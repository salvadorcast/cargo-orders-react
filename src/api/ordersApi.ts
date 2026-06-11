export const UPCOMING_ORDERS_URL =
    'https://129bc152-6319-4e38-b755-534a4ee46195.mock.pstmn.io/orders/upcoming';

export const ALL_ORDERS_URL =
    'https://129bc152-6319-4e38-b755-534a4ee46195.mock.pstmn.io/orders';

export type Destination = {
    type?: 'pickup' | 'dropoff' | string;
    nickname?: string;
    city?: string;
    address?: string;
    raw_address?: string;
    start_date?: string | number;
    end_date?: string | number;
    startDate?: string | number;
    endDate?: string | number;
    show_navigation?: boolean;
    place_id_pickup?: string;
    place_id_dropoff?: string;
    contact_info?: {
        name?: string;
        telephone?: string;
        email?: string;
    };
    contact_name?: string;
    contact_phone?: string;
    contact_email?: string;
    status?: string | number;
    status_string?: string;
    status_class?: string;
};

export type Order = {
    id?: string | number;
    _id?: string;
    reference?: string;
    reference_number?: string;
    order_number?: string;
    orderNumber?: string;
    status?: string | number;
    status_label?: string;
    status_string?: string;
    status_class?: string;
    type?: string;
    start_date?: string | number;
    end_date?: string | number;
    show_navigation?: boolean;
    driver_thumbnail?: string | null;
    destinations?: Destination[];
    pickup?: Destination;
    dropoff?: Destination;
    driver?: {
        name?: string;
        nickname?: string;
        avatar?: string;
        image?: string;
        thumbnail?: string;
        phone?: string;
        telephone?: string;
        email?: string;
    };
    cargo?: {
        type?: string;
    };
    route?: {
        start_date?: string | number;
        end_date?: string | number;
    };
    status_list?: {
        pickup?: { active?: boolean; status?: string }[];
        dropoff?: { active?: boolean; status?: string }[];
    };
};

type RequestResult = {
    orders: Order[];
    error: string | null;
};

function toIsoDate(value?: string | number) {
    if (!value) return '';

    if (typeof value === 'number') {
        return new Date(value).toISOString();
    }

    if (/^\d+$/.test(value)) {
        return new Date(Number(value)).toISOString();
    }

    return value;
}

function getCityFromAddress(address?: string) {
    if (!address) return 'Sin ciudad';

    const parts = address.split(',').map((part) => part.trim()).filter(Boolean);

    if (parts.length >= 3) {
        const possibleCity = parts[parts.length - 3].replace(/[0-9]/g, '').trim();
        return possibleCity || parts[0];
    }

    return parts[0] || 'Sin ciudad';
}

function getStatusLabel(status?: string | number) {
    const currentStatus = Number(status);

    if (currentStatus >= 4) return 'Completada';
    if (currentStatus === 3) return 'Recolección completada';
    if (currentStatus === 2) return 'En tránsito';
    if (currentStatus === 1) return 'Orden asignada';

    return 'Pendiente';
}

function isPickupDestination(destination: Destination) {
    const text = `${destination.type || ''} ${destination.nickname || ''}`.toLowerCase();

    return (
        text.includes('pickup') ||
        text.includes('recolección') ||
        text.includes('recoleccion') ||
        Boolean(destination.place_id_pickup)
    );
}

function isDropoffDestination(destination: Destination) {
    const text = `${destination.type || ''} ${destination.nickname || ''}`.toLowerCase();

    return (
        text.includes('dropoff') ||
        text.includes('entrega') ||
        Boolean(destination.place_id_dropoff)
    );
}

function normalizeDestination(
    destination: Destination | undefined,
    fallbackType: 'pickup' | 'dropoff'
): Destination {
    const startDate = destination?.start_date || destination?.startDate || '';
    const endDate = destination?.end_date || destination?.endDate || '';

    return {
        ...destination,
        type: destination?.type || fallbackType,
        nickname:
            destination?.nickname || (fallbackType === 'pickup' ? 'Recolección' : 'Entrega'),
        address: destination?.address || destination?.raw_address || 'Sin dirección',
        city: destination?.city || getCityFromAddress(destination?.address || destination?.raw_address),
        start_date: toIsoDate(startDate),
        end_date: toIsoDate(endDate),
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(endDate),
        contact_name:
            destination?.contact_name || destination?.contact_info?.name || 'Sin contacto',
        contact_phone:
            destination?.contact_phone || destination?.contact_info?.telephone || 'Sin teléfono',
        contact_email:
            destination?.contact_email || destination?.contact_info?.email || 'Sin correo',
    };
}

function normalizeOrder(rawOrder: any): Order {
    const rawDestinations: Destination[] = Array.isArray(rawOrder?.destinations)
        ? rawOrder.destinations
        : [];

    const pickupDestination =
        rawDestinations.find(isPickupDestination) || rawDestinations[0];

    const dropoffDestination =
        rawDestinations.find(isDropoffDestination) || rawDestinations[1];

    const pickup = normalizeDestination(pickupDestination, 'pickup');
    const dropoff = normalizeDestination(dropoffDestination, 'dropoff');

    const driverData =
        rawOrder?.driver && typeof rawOrder.driver === 'object' ? rawOrder.driver : {};

    const orderNumber =
        rawOrder?.order_number || rawOrder?.orderNumber || rawOrder?._id || rawOrder?.id || 'SIN-ORDEN';

    return {
        ...rawOrder,
        id: rawOrder?._id || rawOrder?.id || orderNumber,
        _id: rawOrder?._id,
        reference:
            rawOrder?.reference ||
            rawOrder?.reference_number ||
            rawOrder?.referenceNumber ||
            'Sin referencia',
        reference_number: rawOrder?.reference_number,
        order_number: String(orderNumber),
        orderNumber: String(orderNumber),
        status: rawOrder?.status ?? 0,
        status_label: rawOrder?.status_string || rawOrder?.status_label || getStatusLabel(rawOrder?.status),
        type: rawOrder?.type || rawOrder?.cargo?.type || 'FTL',
        start_date: toIsoDate(rawOrder?.start_date || rawOrder?.route?.start_date),
        end_date: toIsoDate(rawOrder?.end_date || rawOrder?.route?.end_date),
        destinations: [pickup, dropoff],
        pickup,
        dropoff,
        driver_thumbnail: rawOrder?.driver_thumbnail || driverData?.thumbnail || null,
        driver: {
            name: driverData?.nickname || driverData?.name || 'Conductor',
            nickname: driverData?.nickname,
            avatar: rawOrder?.driver_thumbnail || driverData?.thumbnail || '',
            image: rawOrder?.driver_thumbnail || driverData?.thumbnail || '',
            phone: driverData?.telephone || driverData?.phone || '',
            telephone: driverData?.telephone,
            email: driverData?.email || '',
        },
        status_list: rawOrder?.status_list,
    };
}

function extractOrders(data: any): Order[] {
    if (Array.isArray(data)) return data.map(normalizeOrder);
    if (Array.isArray(data?.result)) return data.result.map(normalizeOrder);
    if (data?.result && typeof data.result === 'object') return [normalizeOrder(data.result)];
    if (Array.isArray(data?.orders)) return data.orders.map(normalizeOrder);
    if (Array.isArray(data?.data)) return data.data.map(normalizeOrder);

    return [];
}

async function requestOrders(url: string): Promise<RequestResult> {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
        const response = await fetch(url, {
            method: 'GET',
            signal: controller.signal,
            headers: {
                Accept: 'application/json',
            },
        });

        clearTimeout(timeout);

        if (!response.ok) {
            return {
                orders: [],
                error: `La API respondio con error HTTP ${response.status}.`,
            };
        }

        const data = await response.json();
        const orders = extractOrders(data);

        if (!orders.length) {
            return {
                orders: [],
                error: 'La API respondio, pero no regresó pedidos.',
            };
        }

        return {
            orders,
            error: null,
        };
    } catch (error: any) {
        clearTimeout(timeout);

        return {
            orders: [],
            error:
                error?.name === 'AbortError'
                    ? 'La peticion tardo demasiado. Intenta nuevamente.'
                    : 'No se pudo conectar con la API.',
        };
    }
}

export function getUpcomingOrders() {
    return requestOrders(UPCOMING_ORDERS_URL);
}

export function getAllOrders() {
    return requestOrders(ALL_ORDERS_URL);
}