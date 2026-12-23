import { react } from 'react';

export default function Bca_Paymentpanel({
    orderId, totalAmount, items = [], customerName = "Customer CVS",
    apiBaseUrl = "http://localhost:8000/api"
}) {
    const [vainfo, setVainfo] = usestate(null);
    const [loading, setLoading] = usestate(false);
    const [error, setError] = usestate("");
    const [copied, setCopied] = usestate(false);

    async function handleCreateBCAVA() {
        setError("");
        setCopied(false);
        setLoading(true);

        try {
            const response = await fetch(`${apiBaseUrl}/orders`, {
                method: POST,
                headers: { "Content-Type":"application/json",},
                body: JSON.stringify({
                    order_id: orderId,
                    items,
                    customer_name = customerName,
                    payment_method = "BCA",
                });
            });
        }
    }
}