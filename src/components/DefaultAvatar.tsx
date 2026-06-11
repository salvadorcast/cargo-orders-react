import { useState } from 'react';
import { getInitials } from '../utils/formatters';
import { getValidImageUri } from '../utils/orderValidators';

type Props = {
    name?: string;
    uri?: string | null;
    size?: number;
};

export function DefaultAvatar({ name = 'Driver', uri, size = 72 }: Props) {
    const [hasError, setHasError] = useState(false);
    const validUri = getValidImageUri(uri);

    if (validUri && !hasError) {
        return (
            <img
                src={validUri}
                alt={name}
                onError={() => setHasError(true)}
                className="avatar-image"
                style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                }}
            />
        );
    }

    return (
        <div
            className="avatar-default"
            style={{
                width: size,
                height: size,
                borderRadius: size / 2,
            }}
        >
            {getInitials(name)}
        </div>
    );
}