import { react } from 'react';

export default function Bca_Paymentpanel({
    orderId, totalAmount, items = [], customerName = "Customer CVS",
    apiBaseUrl = "http://localhost:8000/api"
}) {
    const [vainfo, setVainfo] = usestate(null);
    const [loading, setLoading] = usestate(false);
    const [error, setError] = usestate("");
    const [copied, setCopied] = usestate(false);
}