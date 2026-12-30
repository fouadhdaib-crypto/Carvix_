<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title') | CARVIX</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

    <style>
        :root {
            --navy-950: #0A1733;
            --navy-900: #14223A;
            --navy-700: #2B3B55;
            --orange: #F97316;
            --orange-hover: #EA580C;
            --orange-soft: #FFF1E6;
            --page: #F4F7FB;
            --white: #FFFFFF;
            --border: #E2E8F0;
            --muted: #64748B;
            --danger: #DC2626;
            --danger-soft: #FEF2F2;
            --success: #16A34A;
        }

        *, *::before, *::after { box-sizing: border-box; }

        html, body { margin: 0; min-height: 100%; }

        body {
            font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
            color: var(--navy-900);
            background: var(--page);
            -webkit-font-smoothing: antialiased;
        }

        a { color: var(--orange-hover); font-weight: 600; text-decoration: none; }
        a:hover { text-decoration: underline; }

        .auth-shell {
            width: 100%;
            min-height: 100vh;
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
            gap: 0;
            padding: 0;
        }

        /* Form side */
        .auth-panel {
            display: flex;
            flex-direction: column;
            min-height: 100vh;
            padding: 20px 40px;
            background: var(--white);
            border: 0;
            border-radius: 0;
        }

        .auth-brand { display: inline-flex; align-items: center; }
        .auth-brand img { display: block; width: 168px; height: auto; }

        .auth-main {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 36px 0;
        }

        .auth-card { width: 100%; max-width: 420px; }

        .eyebrow {
            margin: 0 0 10px;
            color: var(--muted);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: .12em;
            text-transform: uppercase;
        }

        .auth-title {
            margin: 0;
            font-family: 'Barlow Condensed', 'Inter', sans-serif;
            font-size: clamp(36px, 4vw, 46px);
            font-weight: 700;
            line-height: 1;
            letter-spacing: -.01em;
            color: var(--navy-950);
        }

        .auth-subtitle {
            margin: 12px 0 28px;
            color: var(--muted);
            font-size: 15px;
            line-height: 1.6;
        }

        .form-alert {
            display: none;
            margin-bottom: 18px;
            padding: 12px 14px;
            border-radius: 12px;
            font-size: 14px;
            line-height: 1.45;
        }
        .form-alert.is-visible { display: block; }
        .form-alert.is-error { color: var(--danger); background: var(--danger-soft); border: 1px solid #FECACA; }
        .form-alert.is-success { color: #166534; background: #F0FDF4; border: 1px solid #BBF7D0; }

        .field { margin-bottom: 16px; }
        .field[hidden] { display: none; }

        .field-label {
            display: block;
            margin-bottom: 7px;
            font-size: 14px;
            font-weight: 600;
        }

        .input-wrap { position: relative; }

        .input-icon {
            position: absolute;
            top: 50%;
            left: 14px;
            width: 18px;
            height: 18px;
            color: #94A3B8;
            transform: translateY(-50%);
            pointer-events: none;
        }

        .input {
            width: 100%;
            height: 48px;
            padding: 0 14px 0 44px;
            color: var(--navy-900);
            font: inherit;
            font-size: 15px;
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: 12px;
            outline: none;
            transition: border-color .15s ease, box-shadow .15s ease;
        }
        .input::placeholder { color: #A0AEC0; }
        .input:hover { border-color: #CBD5E1; }
        .input:focus { border-color: var(--orange); box-shadow: 0 0 0 4px rgba(249, 115, 22, .14); }
        .input.has-toggle { padding-right: 48px; }
        .input.is-invalid { border-color: var(--danger); }
        .input.is-invalid:focus { box-shadow: 0 0 0 4px rgba(220, 38, 38, .12); }

        .toggle-password {
            position: absolute;
            top: 50%;
            right: 6px;
            display: grid;
            place-items: center;
            width: 36px;
            height: 36px;
            color: var(--muted);
            background: transparent;
            border: 0;
            border-radius: 9px;
            cursor: pointer;
            transform: translateY(-50%);
        }
        .toggle-password:hover { color: var(--navy-900); background: var(--page); }
        .toggle-password:focus-visible { outline: 2px solid var(--orange); outline-offset: 1px; }
        .toggle-password svg { width: 18px; height: 18px; }

        .field-error {
            min-height: 0;
            margin-top: 6px;
            color: var(--danger);
            font-size: 13px;
        }
        .field-error:empty { display: none; }

        .field-hint { margin-top: 6px; color: var(--muted); font-size: 13px; }

        .segmented {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4px;
            margin-bottom: 20px;
            padding: 4px;
            background: var(--page);
            border: 1px solid var(--border);
            border-radius: 14px;
        }
        .segmented input { position: absolute; opacity: 0; pointer-events: none; }
        .segmented label {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            height: 42px;
            color: var(--muted);
            font-size: 14px;
            font-weight: 600;
            border-radius: 10px;
            cursor: pointer;
            transition: background .15s ease, color .15s ease;
        }
        .segmented label svg { width: 17px; height: 17px; }
        .segmented input:checked + label { color: var(--white); background: var(--orange); box-shadow: 0 6px 14px rgba(249, 115, 22, .25); }
        .segmented input:focus-visible + label { outline: 2px solid var(--navy-900); outline-offset: 2px; }

        .btn-primary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            width: 100%;
            height: 50px;
            margin-top: 8px;
            color: var(--white);
            font: inherit;
            font-size: 15px;
            font-weight: 700;
            background: var(--orange);
            border: 0;
            border-radius: 12px;
            box-shadow: 0 10px 22px rgba(249, 115, 22, .24);
            cursor: pointer;
            transition: background .15s ease, transform .15s ease;
        }
        .btn-primary:hover { background: var(--orange-hover); }
        .btn-primary:active { transform: translateY(1px); }
        .btn-primary:focus-visible { outline: 3px solid var(--navy-900); outline-offset: 2px; }
        .btn-primary:disabled { cursor: wait; opacity: .75; }

        .spinner {
            display: none;
            width: 17px;
            height: 17px;
            border: 2px solid rgba(255, 255, 255, .45);
            border-top-color: var(--white);
            border-radius: 50%;
            animation: spin .7s linear infinite;
        }
        .is-loading .spinner { display: inline-block; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .auth-switch {
            margin: 24px 0 0;
            color: var(--muted);
            font-size: 14px;
            text-align: center;
        }

        .auth-footer {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            color: #94A3B8;
            font-size: 12px;
        }

        /* Visual side */
        .auth-visual {
            position: sticky;
            top: 0;
            height: 100vh;
            overflow: hidden;
            background: var(--navy-950);
            border-radius: 0;
            isolation: isolate;
        }

        .auth-visual img {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: 42% 38%;
            z-index: -2;
        }

        .auth-visual::after {
            content: '';
            position: absolute;
            inset: 0;
            z-index: -1;
            background:
                linear-gradient(180deg, rgba(10, 23, 51, .18) 0%, rgba(10, 23, 51, 0) 34%),
                linear-gradient(0deg, rgba(10, 23, 51, .96) 0%, rgba(10, 23, 51, .72) 28%, rgba(10, 23, 51, 0) 56%);
        }

        .visual-top {
            position: absolute;
            top: 24px;
            right: 24px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 8px 12px;
            color: var(--white);
            font-size: 12px;
            font-weight: 600;
            background: rgba(10, 23, 51, .55);
            border: 1px solid rgba(255, 255, 255, .16);
            border-radius: 999px;
            backdrop-filter: blur(10px);
        }
        .visual-top .dot { width: 7px; height: 7px; background: var(--success); border-radius: 50%; box-shadow: 0 0 0 3px rgba(22, 163, 74, .25); }

        .visual-copy {
            position: absolute;
            right: 40px;
            bottom: 40px;
            left: 40px;
            color: var(--white);
        }

        .visual-kicker {
            display: inline-block;
            margin-bottom: 14px;
            padding: 6px 10px;
            color: var(--white);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: .12em;
            text-transform: uppercase;
            background: var(--orange);
            border-radius: 7px;
        }

        .visual-title {
            max-width: 520px;
            margin: 0;
            font-family: 'Barlow Condensed', 'Inter', sans-serif;
            font-size: clamp(38px, 4.2vw, 58px);
            font-weight: 700;
            line-height: .98;
        }
        .visual-title span { color: var(--orange); }

        .visual-text {
            max-width: 470px;
            margin: 14px 0 22px;
            color: rgba(255, 255, 255, .76);
            font-size: 15px;
            line-height: 1.6;
        }

        .visual-points { display: flex; flex-wrap: wrap; gap: 10px; }

        .visual-point {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 9px 12px;
            color: var(--white);
            font-size: 13px;
            font-weight: 600;
            background: rgba(255, 255, 255, .08);
            border: 1px solid rgba(255, 255, 255, .14);
            border-radius: 11px;
            backdrop-filter: blur(10px);
        }
        .visual-point svg { width: 16px; height: 16px; color: var(--orange); }

        @media (max-width: 1080px) {
            .auth-panel { padding: 20px 28px; }
            .visual-copy { right: 28px; bottom: 28px; left: 28px; }
        }

        @media (max-width: 900px) {
            .auth-shell { display: block; padding: 0; }
            .auth-visual { display: none; }
            .auth-panel { min-height: 100vh; padding: 20px; border: 0; border-radius: 0; }
            .auth-main { align-items: flex-start; padding-top: 48px; }
        }

        @media (max-width: 420px) {
            .auth-brand img { width: 144px; }
            .auth-footer { flex-direction: column; align-items: center; }
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { transition: none !important; animation: none !important; }
        }
    </style>
</head>
<body>
    <div class="auth-shell">
        <section class="auth-panel">
            <div class="auth-brand">
                <img src="{{ asset('images/carvix-logo.svg') }}" alt="CARVIX">
            </div>

            <main class="auth-main">
                <div class="auth-card">
                    @yield('content')
                </div>
            </main>

            <footer class="auth-footer">
                <span>&copy; {{ date('Y') }} CARVIX</span>
                <span>Auto parts marketplace</span>
            </footer>
        </section>

        <aside class="auth-visual" aria-hidden="true">
            <img src="{{ asset('images/carvix-engine.jpg') }}" alt="">

            <div class="visual-top"><span class="dot"></span> Parts marketplace</div>

            <div class="visual-copy">
                <span class="visual-kicker">@yield('visual_kicker', 'Built for drivers')</span>
                <h2 class="visual-title">@yield('visual_title')</h2>
                <p class="visual-text">@yield('visual_text')</p>

                <div class="visual-points">
                    <span class="visual-point">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                        Fitment matched
                    </span>
                    <span class="visual-point">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                        Verified sellers
                    </span>
                    <span class="visual-point">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
                        Secure checkout
                    </span>
                </div>
            </div>
        </aside>
    </div>

    <script>
        (() => {
            const eyeOpen = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
            const eyeClosed = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="m1 1 22 22"/></svg>';

            document.querySelectorAll('[data-toggle-password]').forEach((button) => {
                const input = document.getElementById(button.dataset.togglePassword);
                button.innerHTML = eyeOpen;

                button.addEventListener('click', () => {
                    const show = input.type === 'password';
                    input.type = show ? 'text' : 'password';
                    button.innerHTML = show ? eyeClosed : eyeOpen;
                    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
                });
            });

            document.querySelectorAll('[data-auth-form]').forEach((form) => {
                const alertBox = form.querySelector('[data-form-alert]');
                const submit = form.querySelector('[type="submit"]');

                const showAlert = (message, type = 'error') => {
                    alertBox.textContent = message;
                    alertBox.className = `form-alert is-visible is-${type}`;
                };

                const clearErrors = () => {
                    alertBox.className = 'form-alert';
                    alertBox.textContent = '';
                    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
                    form.querySelectorAll('[data-error-for]').forEach((el) => { el.textContent = ''; });
                };

                const showFieldErrors = (errors) => {
                    let first = null;

                    Object.entries(errors).forEach(([field, messages]) => {
                        const input = form.querySelector(`[name="${field}"]`);
                        const error = form.querySelector(`[data-error-for="${field}"]`);
                        if (input) {
                            input.classList.add('is-invalid');
                            first ??= input;
                        }
                        if (error) error.textContent = messages[0];
                    });

                    first?.focus();
                };

                form.addEventListener('submit', async (event) => {
                    event.preventDefault();
                    clearErrors();

                    const payload = {};
                    new FormData(form).forEach((value, key) => {
                        const field = form.querySelector(`[name="${key}"]`);
                        if (!field?.closest('[hidden]')) payload[key] = value;
                    });

                    submit.disabled = true;
                    submit.classList.add('is-loading');

                    try {
                        const response = await fetch(form.dataset.endpoint, {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'Accept': 'application/json',
                                'Content-Type': 'application/json',
                                'X-Requested-With': 'XMLHttpRequest',
                                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                            },
                            body: JSON.stringify(payload),
                        });

                        const data = await response.json().catch(() => ({}));

                        if (response.ok) {
                            showAlert(data.message || data.msg || 'Success. Redirecting...', 'success');
                            window.location.assign(form.dataset.redirect);
                            return;
                        }

                        if (response.status === 422 && data.errors) {
                            showFieldErrors(data.errors);
                            showAlert('Please check the highlighted fields.');
                        } else {
                            showAlert(data.message || data.error || 'Something went wrong. Please try again.');
                        }
                    } catch (error) {
                        showAlert('We could not reach the server. Check your connection and try again.');
                    } finally {
                        submit.disabled = false;
                        submit.classList.remove('is-loading');
                    }
                });
            });
        })();
    </script>

    @stack('scripts')
</body>
</html>
