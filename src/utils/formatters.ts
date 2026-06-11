export function shortText(value?: string, maxLength = 34) {
    if (!value) return 'Sin información';
    return value.length <= maxLength ? value : `${value.substring(0, maxLength)}...`;
}

export function getInitials(name?: string) {
    if (!name) return 'DR';

    const words = name.trim().split(' ').filter(Boolean);

    if (words.length === 1) {
        return words[0].substring(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function parseApiDate(value?: string | number) {
    if (!value) return '';

    if (typeof value === 'number') {
        const timestamp = value < 10000000000 ? value * 1000 : value;
        const date = new Date(timestamp);
      /*   return date.getTime(); */
        return Number.isNaN(date.getTime()) ? '' : date;
    }

    if (/^\d+$/.test(value)) {
        const numberValue = Number(value);
        const timestamp = numberValue < 10000000000 ? numberValue * 1000 : numberValue;
        const date = new Date(timestamp);
        return Number.isNaN(date.getTime()) ? '' : date;
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date;
}

export function formatOrderDate(value?: string | number) {
    const date = parseApiDate(value);

    if (!date) return 'Sin fecha';

    return date.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
    });
}

export function formatOrderLongDate(value?: string | number) {
    const date = parseApiDate(value);

    if (!date) return 'Sin fecha';

    return date.toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export function formatOrderTime(value?: string | number) {
    const date = parseApiDate(value);

    if (!date) return '--:--';

    return date.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function canNavigateByStartDate(value?: string | number) {
    const startDate = parseApiDate(value);
    if (!startDate) return false;

    return Date.now() >= startDate.getTime();
}

export function getRemainingTimeLabel(value?: string | number) {
    const startDate = parseApiDate(value);

    if (!startDate) return 'Sin fecha de inicio';

    const diff = startDate.getTime() - Date.now();

    if (diff <= 0) return "It's time for pickup";

    const totalMinutes = Math.ceil(diff / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours <= 0) return `Start pickup in ${minutes} min`;

    return `Start pickup in ${hours}:${String(minutes).padStart(2, '0')}`;
}