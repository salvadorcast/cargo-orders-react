import { useEffect, useState } from 'react';
import { Bell, Search, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { getUpcomingOrders, type Order } from '../api/ordersApi';
import { OrderCard } from '../components/OrderCard';
import {
    getOrderNumber,
    sanitizeOrderSearch,
} from '../utils/orderValidators';

export function CargoOrdersPage() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState<Order[]>([]);
    const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('Upcoming');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function loadOrders() {
        setLoading(true);
        setError('');

        const response = await getUpcomingOrders();

        setOrders(response.orders);
        setFilteredOrders(response.orders);
        setError(response.error || '');
        setLoading(false);
    }

    function handleSearch(value: string) {
        const cleanValue = sanitizeOrderSearch(value);

        setSearch(cleanValue);

        if (!cleanValue) {
            setFilteredOrders(orders);
            return;
        }

        const query = cleanValue.toLowerCase();

        const result = orders.filter((order) =>
            getOrderNumber(order).toLowerCase().includes(query)
        );

        setFilteredOrders(result);
    }

    function handleResume(order: Order) {
        const orderNumber = getOrderNumber(order);

        if (!orderNumber) {
            alert('No se puede abrir el resumen porque la orden no tiene numero.');
            return;
        }

        sessionStorage.setItem('selectedOrder', JSON.stringify(order));
        navigate(`/details/${orderNumber}`);
    }

    useEffect(() => {
        loadOrders();
    }, []);

    return (
        <main className="app-shell">
            <section className="mobile-frame">
                <header className="page-header">
                    <button
                        className="icon-button"
                        type="button"
                        aria-label="Ver informacion del desarrollador"
                        onClick={() => navigate('/about')}
                    >
                        <Info size={30} />
                    </button>

                    <h1> Cargo Orders </h1>

                    <button className="icon-button yellow-icon" type="button" aria-label="Notificaciones">
                        <Bell size={22} />
                    </button>
                </header>

                <nav className="tabs" aria-label="Filtros de pedidos">
                    {['Upcoming', 'Completed', 'Past'].map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            className={`tab ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>

                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search by order number"
                        value={search}
                        maxLength={20}
                        onChange={(event) => handleSearch(event.target.value)}
                    />
                </div>

                {loading && (
                    <div className="center-state">
                        <h2>Cargando pedidos...</h2>
                        <p>Consultando informacion desde la API.</p>
                    </div>
                )}

                {!loading && error && (
                    <div className="center-state">
                        <h2>No se pudieron cargar los pedidos</h2>
                        <p>{error}</p>
                        <button className="primary-action" type="button" onClick={loadOrders}>
                            Reintentar
                        </button>
                    </div>
                )}

                {!loading && !error && filteredOrders.length === 0 && (
                    <div className="center-state">
                        <h2>No hay resultados</h2>
                        <p>Intenta buscar con otro número de orden.</p>
                    </div>
                )}

                {!loading &&
                    !error &&
                    filteredOrders.map((order) => (
                        <OrderCard
                            key={getOrderNumber(order)}
                            order={order}
                            onResume={() => handleResume(order)}
                        />
                    ))}
                
            </section>
        </main>
    );
}