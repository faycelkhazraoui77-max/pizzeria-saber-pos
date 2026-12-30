import type { Order, PrintMode, Settings } from '../types';
import { money } from '../data';

type Props = {
  order: Order;
  mode: PrintMode;
  settings: Settings;
};

export function ReceiptPrint({ order, mode, settings }: Props) {
  const computedSubtotal = order.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const subtotal = Number.isFinite(order.subtotal) && order.subtotal >= 0 ? order.subtotal : computedSubtotal;
  const deliveryFee = order.type === 'Livraison' ? Math.max(0, order.deliveryFee || 0) : 0;
  const discount = Number.isFinite(order.discount)
    ? Math.max(0, order.discount)
    : Math.max(0, subtotal + deliveryFee - order.total);
  const hasCustomerInfo = Boolean(order.customer.trim() || order.phone.trim() || order.address.trim());

  if (mode === 'kitchen') {
    return (
      <section className="receipt-print receipt-kitchen" aria-hidden="true">
        <header className="receipt-header">
          <h1>BON CUISINE</h1>
          <p className="receipt-big-num">{order.number}</p>
          <p className="receipt-type-pill">{order.type.toUpperCase()}</p>
          <p>{order.createdAt}</p>
        </header>

        {hasCustomerInfo && (
          <>
            <div className="receipt-rule" />
            <div className="receipt-customer-box">
              {order.customer && (
                <div>
                  <strong>Client :</strong> {order.customer}
                </div>
              )}
              {order.phone && (
                <div>
                  <strong>Tél :</strong> {order.phone}
                </div>
              )}
              {order.type === 'Livraison' && order.address && (
                <div>
                  <strong>Adresse :</strong> {order.address}
                </div>
              )}
            </div>
          </>
        )}

        <div className="receipt-rule" />
        <div className="receipt-items">
          {order.items.map((item, idx) => (
            <div className="receipt-kitchen-item" key={`${item.key}-${idx}`}>
              <div className="receipt-kitchen-qty">
                {item.qty}× {item.name}
                {item.size ? ` (${item.size})` : ''}
              </div>
              {item.extras && item.extras.length > 0 && (
                <div className="receipt-mod">+ {item.extras.join(', ')}</div>
              )}
              {item.removed && item.removed.length > 0 && (
                <div className="receipt-mod receipt-mod-sans">SANS : {item.removed.join(', ')}</div>
              )}
              {item.note && <div className="receipt-mod">Note : {item.note}</div>}
            </div>
          ))}
        </div>

        {order.orderNote && (
          <>
            <div className="receipt-rule" />
            <div className="receipt-order-note">
              <strong>NOTE COMMANDE :</strong> {order.orderNote}
            </div>
          </>
        )}
        <div className="receipt-rule" />
        <p className="receipt-center">
          Total articles : <strong>{order.items.reduce((s, i) => s + i.qty, 0)}</strong>
        </p>
      </section>
    );
  }

  return (
    <section className="receipt-print" aria-hidden="true">
      <header className="receipt-header">
        <h1>{settings.restaurantName.toUpperCase()}</h1>
        <p>{order.type === 'Livraison' ? 'TICKET DE LIVRAISON' : 'TICKET DE CAISSE'}</p>
        {settings.restaurantAddress && <p>{settings.restaurantAddress}</p>}
        {settings.restaurantPhone && <p>Tél : {settings.restaurantPhone}</p>}
      </header>

      <div className="receipt-rule" />
      <p className="receipt-center receipt-order-num">
        <strong>Commande : {order.number}</strong>
      </p>
      <p className="receipt-center">{order.createdAt}</p>
      <p className="receipt-center receipt-type-pill">{order.type.toUpperCase()}</p>

      {hasCustomerInfo && (
        <div className="receipt-customer-box">
          <div className="receipt-customer-title">
            {order.type === 'Livraison' ? 'INFORMATIONS LIVRAISON' : 'CLIENT'}
          </div>
          {order.customer && (
            <div>
              <strong>Client :</strong> {order.customer}
            </div>
          )}
          {order.phone && (
            <div>
              <strong>Tél :</strong> {order.phone}
            </div>
          )}
          {order.address && (
            <div>
              <strong>Adresse :</strong> {order.address}
            </div>
          )}
        </div>
      )}

      <div className="receipt-rule" />
      <div className="receipt-items">
        {order.items.map((item, idx) => (
          <div className="receipt-item" key={`${item.key}-${idx}`}>
            <div className="receipt-item-name">
              {item.qty} × {item.name}
              {item.size ? ` (${item.size})` : ''}
            </div>
            <strong>{money(item.qty * item.unitPrice)}</strong>
            {item.extras && item.extras.length > 0 && <small>+ {item.extras.join(', ')}</small>}
            {item.removed && item.removed.length > 0 && <small>Sans : {item.removed.join(', ')}</small>}
            {item.note && <small>Note : {item.note}</small>}
          </div>
        ))}
      </div>

      <div className="receipt-rule" />
      <div className="receipt-total-line">
        <span>Sous-total</span>
        <strong>{money(subtotal)}</strong>
      </div>
      {discount > 0 && (
        <div className="receipt-total-line">
          <span>Remise</span>
          <strong>- {money(discount)}</strong>
        </div>
      )}
      {order.type === 'Livraison' && (
        <div className="receipt-total-line">
          <span>Frais de livraison</span>
          <strong>{money(deliveryFee)}</strong>
        </div>
      )}
      <div className="receipt-grand-total">
        <span>TOTAL À PAYER</span>
        <strong>{money(order.total)}</strong>
      </div>

      <div className="receipt-payment-block">
        <p className="receipt-center">
          Paiement : <strong>{order.payment}</strong>
        </p>
        {order.payment === 'Espèces' &&
          order.cashReceived !== undefined &&
          order.cashReceived > 0 && (
            <>
              <div className="receipt-total-line">
                <span>Reçu</span>
                <strong>{money(order.cashReceived)}</strong>
              </div>
              <div className="receipt-total-line">
                <span>Monnaie rendue</span>
                <strong>{money(Math.max(0, order.cashReceived - order.total))}</strong>
              </div>
            </>
          )}
      </div>

      {order.orderNote && (
        <>
          <div className="receipt-rule" />
          <p className="receipt-center">Note : {order.orderNote}</p>
        </>
      )}

      <div className="receipt-rule" />
      <p className="receipt-center receipt-thanks">Merci pour votre commande !</p>
      <p className="receipt-center">Bon appétit !</p>
    </section>
  );
}
