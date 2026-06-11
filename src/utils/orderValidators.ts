import type { Destination, Order } from '../api/ordersApi';
import { canNavigateByStartDate } from './formatters';

export function getOrderNumber(order?: Order | null) {
    return String(order?.order_number || order?.orderNumber || order?.id || '').trim();
}

export function getStatusNumber(order?: Order | null) {
    const status = Number(order?.status);

    if (Number.isNaN(status)) return 0;

    return status;
}

export function sanitizeOrderSearch(value: string) {
    return value.replace(/[^a-zA-Z0-9#-]/g, '').trim().slice(0, 20);
}

export function isValidOrder(order?: Order | null) {
    return Boolean(getOrderNumber(order));
}

export function canStartNavigation(order?: Order | null) {
    if (!order) return false;

    return canNavigateByStartDate(order.start_date);
}

export function canTrackOrder(order?: Order | null) {
    return getStatusNumber(order) >= 3;
}

export function getDestinationByType(
    order: Order | null,
    type: 'pickup' | 'dropoff'
): Destination | undefined {
    if (!order?.destinations?.length) return undefined;

    const destinations = order.destinations;

    const match = destinations.find((destination) => {
        const text = `${destination.type || ''} ${destination.nickname || ''}`.toLowerCase();

        if (type === 'pickup') {
            return (
                text.includes('pickup') ||
                text.includes('recolección') ||
                text.includes('recoleccion') ||
                Boolean(destination.place_id_pickup)
            );
        }

        return (
            text.includes('dropoff') ||
            text.includes('entrega') ||
            Boolean(destination.place_id_dropoff)
        );
    });

    if (match) return match;

    return type === 'pickup' ? destinations[0] : destinations[1];
}

export function getValidImageUri(value?: string | null) {
    if (!value) return '';

    const cleanValue = value.trim();

    if (!cleanValue) return '';

    if (cleanValue.startsWith('http://') || cleanValue.startsWith('https://')) {
        return cleanValue;
    }

    return '';
}