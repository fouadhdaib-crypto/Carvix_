<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>401 · Sign in required | Carvix</title>
    <style>
        :root{color-scheme:light;--ink:#0a1733;--muted:#64748b;--orange:#f97316;--line:#e2e8f0}
        *{box-sizing:border-box}
        body{min-height:100vh;margin:0;display:grid;place-items:center;padding:24px;background:#f5f7fb;color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif}
        main{width:min(100%,520px);padding:42px;border:1px solid var(--line);border-radius:20px;background:#fff;box-shadow:0 18px 55px #0a17330d;text-align:center}
        .brand{display:inline-flex;align-items:center;gap:10px;margin-bottom:34px;color:var(--ink);font-size:20px;font-weight:800;letter-spacing:.04em;text-decoration:none}
        .brand-mark{display:grid;width:38px;height:38px;place-items:center;border-radius:12px;background:#fff1e7;color:var(--orange);font-size:21px}
        .code{margin:0;color:var(--orange);font-size:13px;font-weight:800;letter-spacing:.18em}
        h1{margin:10px 0 12px;font-size:clamp(27px,6vw,36px);letter-spacing:-.04em}
        p{max-width:370px;margin:0 auto 26px;color:var(--muted);font-size:15px;line-height:1.65}
        .actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
        .button{display:inline-flex;min-height:44px;align-items:center;justify-content:center;padding:0 18px;border:1px solid var(--line);border-radius:10px;color:#334155;font-size:14px;font-weight:700;text-decoration:none}
        .button-primary{border-color:var(--orange);background:var(--orange);color:#fff}
        .button:hover{filter:brightness(.97)}
        a:focus-visible{outline:3px solid #fb923c;outline-offset:3px}
        @media(max-width:480px){main{padding:32px 22px}.actions{flex-direction:column}.button{width:100%}}
    </style>
</head>
<body>
    <main aria-labelledby="error-title">
        <a class="brand" href="{{ url('/') }}" aria-label="Carvix home"><span class="brand-mark" aria-hidden="true">C</span>CARVIX</a>
        <p class="code">ERROR 401</p>
        <h1 id="error-title">Sign in required</h1>
        <p>You need to sign in with an authorized account before you can view this page.</p>
        <div class="actions">
            <a class="button button-primary" href="{{ route('login') }}">Sign in</a>
            <a class="button" href="{{ url('/') }}">Back to home</a>
        </div>
    </main>
</body>
</html>
