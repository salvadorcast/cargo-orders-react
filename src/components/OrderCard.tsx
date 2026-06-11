import { Eye, MapPin, Truck } from 'lucide-react';

import type { Order } from '../api/ordersApi';
import {
    formatOrderDate,
    formatOrderTime,
    getRemainingTimeLabel,
    shortText,
} from '../utils/formatters';
import {
    canStartNavigation,
    getOrderNumber,
} from '../utils/orderValidators';

type Props = {
    order: Order;
    onResume: () => void;
};

export function OrderCard({ order, onResume }: Props) {
    const orderNumber = getOrderNumber(order) || 'SIN-ORDEN';
    const status =
        order.status_label ||
        order.status_string ||
        String(order.status || 'Pendiente');

    const type = order.type || 'FTL';

    const pickupCity = order.pickup?.city || 'Sin ciudad';
    const pickupAddress = order.pickup?.address || 'Sin dirección';
    const pickupDate = order.pickup?.start_date || order.start_date;

    const dropoffCity = order.dropoff?.city || 'Sin ciudad';
    const dropoffAddress = order.dropoff?.address || 'Sin dirección';
    const dropoffDate = order.dropoff?.start_date || order.end_date;

    const navigationEnabled = canStartNavigation(order);
    const navigationLabel = getRemainingTimeLabel(order.start_date);

    function handleNavigate() {
        if (!navigationEnabled) {
            alert(
                'Navegación no disponible. El boton se habilitara cuando el start_date sea menor o igual al tiempo actual.'
            );
            return;
        }

        console.log('Navegar');
    }

    return (
        <article className="order-wrapper">
            <p className="order-title">
                Order <strong>#{orderNumber}</strong>
            </p>

            <div className="order-card">
                <div className="order-card-header">
                    <div className="order-type">
                        <Truck size={20} />
                        <span>{type}</span>
                    </div>

                    <div className="order-status">
                        <span
                            className={`status-dot ${Number(order.status) >= 2 ? 'status-blue' : 'status-gray'
                                }`}
                        />
                        <span>{status}</span>
                    </div>
                </div>

                <div className="route-body">
                    <div className="route-icons">
                        <Truck size={20} />
                        <span className="route-line" />
                        <MapPin size={19} className="yellow-icon" />
                    </div>

                    <div className="route-info">
                        <div className="route-row">
                            <div>
                                <span className="label">PICKUP</span>
                                <h3>{pickupCity}</h3>
                                <p>{shortText(pickupAddress, 42)}</p>
                            </div>

                            <div className="date-box">
                                <span>{formatOrderDate(pickupDate)}</span>
                                <strong>{formatOrderTime(pickupDate)}</strong>
                            </div>
                        </div>

                        <div className="route-row">
                            <div>
                                <span className="label">DROPOFF</span>
                                <h3>{dropoffCity}</h3>
                                <p>{shortText(dropoffAddress, 42)}</p>
                            </div>

                            <div className="date-box">
                                <span>{formatOrderDate(dropoffDate)}</span>
                                <strong>{formatOrderTime(dropoffDate)}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="order-actions">
                    <button
                        type="button"
                        onClick={handleNavigate}
                        className={`primary-action ${!navigationEnabled ? 'disabled' : ''}`}
                    >
                        {navigationEnabled ? "It's time for pickup" : navigationLabel}
                    </button>

                    <button type="button" onClick={onResume} className="resume-action">
                        Resume <Eye size={18} />
                    </button>
                </div>
            </div>
        </article>
    );
}