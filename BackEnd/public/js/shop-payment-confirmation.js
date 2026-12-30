(() => {
    const page = document.querySelector('[data-payment-confirmation]');
    if (!page) return;
    const message = page.querySelector('[data-confirmation-message]');
    const id = new URLSearchParams(window.location.search).get('payment');
    if (!id || !/^\d+$/.test(id)) {
        message.textContent = 'No payment was selected.';
        return;
    }
    fetch(page.dataset.paymentUrl + '/' + id, {
        credentials: 'same-origin', headers: { Accept: 'application/json' }, cache: 'no-store',
    }).then(async (response) => {
        if (!response.ok) throw new Error('Payment details could not be loaded.');
        const { data } = await response.json();
        message.textContent = data.is_simulated
            ? 'Payment confirmed. Order: ' + data.order_number + '. No real money was charged.'
            : 'Payment ' + data.status + '. Order: ' + data.order_number + '.';
    }).catch((error) => { message.textContent = error.message; });
})();
