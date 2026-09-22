import { useState, useEffect } from 'react';

const ExamTimer = ({ expiresAt, onExpire }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const [isExpired, setIsExpired] = useState(false);

    useEffect(() => {
        if (!expiresAt) return;

        const targetTime = new Date(expiresAt).getTime();

        const calculateTimeLeft = () => {
            const now = new Date().getTime();
            const difference = targetTime - now;

            if (difference <= 0) {
                setTimeLeft('00:00');
                if (!isExpired) {
                    setIsExpired(true);
                    onExpire();
                }
                return;
            }

            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);

            setTimeLeft(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [expiresAt, isExpired, onExpire]);

    return (
        <div style={{ padding: '0.5rem 1rem', background: 'var(--error-color)', color: 'white', borderRadius: '4px', fontWeight: 'bold' }}>
            Time: {timeLeft || '--:--'}
        </div>
    );
};

export default ExamTimer;
