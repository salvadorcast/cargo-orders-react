import { useEffect, useMemo, useState } from 'react';
import {
    Bell,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronUp,
    Package,
    Truck,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

import { getAllOrders, type Destination, type Order } from '../api/ordersApi';
import { DefaultAvatar } from '../components/DefaultAvatar';
import {
    formatOrderLongDate,
    formatOrderTime,
    shortText,
} from '../utils/formatters';
import {
    canTrackOrder,
    getDestinationByType,
    getOrderNumber,
    getStatusNumber,
} from '../utils/orderValidators';

type DestinationType = 'pickup' | 'dropoff';

function getStoredOrder() {
    try {
        const value = sessionStorage.getItem('selectedOrder');
        return value ? (JSON.parse(value) as Order) : null;
    } catch {
        return null;
    }
}

function getSelectedDate(destination?: Destination) {
    return (
        destination?.start_date ||
        destination?.startDate ||
        destination?.end_date ||
        destination?.endDate
    );
}

export function CargoDetailsPage() {
    const navigate = useNavigate();
    const params = useParams();

    const initialOrder = useMemo(() => getStoredOrder(), []);

    const [order, setOrder] = useState<Order | null>(initialOrder);
    const [selectedDestination, setSelectedDestination] =
        useState<DestinationType>('pickup');
    const [expanded, setExpanded] = useState(true);

    const statusNumber = getStatusNumber(order);
    const trackEnabled = canTrackOrder(order);

    const pickup = getDestinationByType(order, 'pickup') || order?.pickup;
    const dropoff = getDestinationByType(order, 'dropoff') || order?.dropoff;

    const selectedData = selectedDestination === 'pickup' ? pickup : dropoff;
    const selectedDate = getSelectedDate(selectedData);

    async function enrichOrderDetail() {
        const orderNumber = params.orderNumber || getOrderNumber(initialOrder);

        if (!orderNumber) return;

        const response = await getAllOrders();

        if (response.error) {
            console.log(response.error);
            return;
        }

        const matchedOrder = response.orders.find(
            (item) => getOrderNumber(item) === orderNumber
        );

        if (!matchedOrder) {
            console.log(
                `El endpoint /orders no regresó detalle para ${orderNumber}. Se conserva /orders/upcoming.`
            );
            return;
        }

        setOrder((current) => ({
            ...current,
            ...matchedOrder,
            destinations: matchedOrder.destinations?.length
                ? matchedOrder.destinations
                : current?.destinations,
            pickup: matchedOrder.pickup || current?.pickup,
            dropoff: matchedOrder.dropoff || current?.dropoff,
            driver: matchedOrder.driver || current?.driver,
            status_list: matchedOrder.status_list || current?.status_list,
        }));
    }

    function handleTrackOrder() {
        if (!trackEnabled) {
            alert('Track Order solo se activa cuando el status es 3 o mayor.');
            return;
        }

        console.log('Track Order');
    }

    useEffect(() => {
        enrichOrderDetail();
    }, []);

    if (!order) {
        return (
            <main className="app-shell">
                <section className="mobile-frame">
                    <div className="center-state">
                        <h2>No se pudo abrir la orden</h2>
                        <p>Regresa a la lista y selecciona una orden nuevamente.</p>
                        <button className="primary-action" onClick={() => navigate('/')}>
                            Regresar
                        </button>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="app-shell">
            <section className="mobile-frame">
                <header className="page-header">
                    <button className="icon-button" type="button" onClick={() => navigate('/')}>
                        <ChevronLeft size={26} />
                    </button>

                    <h1>Cargo Details</h1>

                    <button className="icon-button yellow-icon" type="button">
                        <Bell size={22} />
                    </button>
                </header>

                <section className="details-route-card">
                    <p className="reference">
                        Referencia {order.reference || order.reference_number || 'Sin referencia'}
                    </p>

                    <h2>Order #{getOrderNumber(order)}</h2>

                    <button
                        type="button"
                        className={`destination-button ${selectedDestination === 'pickup' ? 'active' : ''
                            }`}
                        onClick={() => setSelectedDestination('pickup')}
                    >
                        <span className="destination-icon yellow-bg">
                            <Truck size={18} />
                        </span>

                        <span>
                            <small>PICKUP</small>
                            <strong>{pickup?.city || 'Sin ciudad'}</strong>
                            <em>{shortText(pickup?.address || 'Sin dirección', 42)}</em>
                        </span>
                    </button>

                    <span className="details-line" />

                    <button
                        type="button"
                        className={`destination-button ${selectedDestination === 'dropoff' ? 'active' : ''
                            }`}
                        onClick={() => setSelectedDestination('dropoff')}
                    >
                        <span className="destination-icon dark-bg">
                            <Package size={16} />
                        </span>

                        <span>
                            <small>DROPOFF</small>
                            <strong>{dropoff?.city || 'Sin ciudad'}</strong>
                            <em>{shortText(dropoff?.address || 'Sin dirección', 42)}</em>
                        </span>
                    </button>
                </section>

                <section className="timeline-card">
                    <div className="avatar-floating">
                        <DefaultAvatar
                            name={order.driver?.name}
                            uri={order.driver?.avatar || order.driver_thumbnail}
                            size={76}
                        />
                    </div>

                    <h2>{formatOrderTime(order.start_date)}</h2>

                    <div className="timeline-list">
                        {[
                            'Created Order',
                            'Accepted Order',
                            'Pickup set up by William',
                            'Pickup Completed',
                        ].map((label, index) => {
                            const step = index + 1;
                            const active = statusNumber >= step;

                            return (
                                <div className="timeline-row" key={label}>
                                    <div className="timeline-icon-column">
                                        <span className={`timeline-circle ${active ? 'active' : ''}`}>
                                            {active ? <Check size={14} /> : null}
                                        </span>

                                        {index < 3 && <span className="timeline-line" />}
                                    </div>

                                    <p className={!active ? 'disabled-text' : ''}>{label}</p>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        className={`track-button ${!trackEnabled ? 'disabled' : ''}`}
                        onClick={handleTrackOrder}
                    >
                        Track Order
                    </button>
                </section>

                <section className="data-panel">
                    <button
                        type="button"
                        className="panel-header"
                        onClick={() => setExpanded((current) => !current)}
                    >
                        <span>
                            {selectedDestination === 'pickup' ? 'Pickup Data' : 'Dropoff Data'}
                        </span>

                        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>

                    {expanded && (
                        <div className="panel-content">
                            <p>{selectedData?.address || 'Sin dirección'}</p>
                            <p>
                                {formatOrderLongDate(selectedDate)} • {formatOrderTime(selectedDate)}
                            </p>
                            <p>{selectedData?.contact_phone || selectedData?.contact_info?.telephone || 'Sin teléfono'}</p>
                            <p>{selectedData?.contact_email || selectedData?.contact_info?.email || 'Sin correo'}</p>
                        </div>
                    )}
                </section>
            </section>
        </main>
    );
}