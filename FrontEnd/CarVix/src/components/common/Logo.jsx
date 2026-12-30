import { Link } from "react-router-dom";
export default function Logo({ href = "#top" }) {
  const logo = (
    <svg viewBox="100 177 1985 347" fill="#fff" aria-hidden="true">
      <path d="M236 178H483L426 263H283L208 372L244 432H367L426 521H190L101 370Z" />
      <path
        fill="var(--orange)"
        d="M295 296H396L471 403L560 251H661L504 522H448Z"
      />
      <path d="M772 257H976L936 306H800Q789 306 786 316L760 390Q757 400 767 400H911L869 455H713L683 418L728 284Z" />
      <path d="M893 455L1045 257H1141L1181 455H1108L1105 421H1011L1045 375H1097L1083 303L967 455Z" />
      <path d="M1236 257H1418Q1448 259 1456 292L1440 354Q1425 388 1386 389L1434 455H1357L1312 389H1269L1254 455H1188L1215 342H1368Q1379 342 1381 333L1385 315Q1387 306 1376 306H1224Z" />
      <path d="M1464 257H1534L1561 400L1656 257H1729L1596 455H1501ZM1742 257H1809L1754 455H1688Z" />
      <path
        fill="var(--orange)"
        d="M1822 257H1903L1939 309L1998 257H2084L1972 354L2042 455H1957L1918 398L1855 455H1767L1886 351Z"
      />
    </svg>
  );
  if (href.startsWith("#"))
    return (
      <a className="logo" href={href} aria-label="CarVix">
        {logo}
      </a>
    );
  return (
    <Link
      className="logo"
      to={href}
      state={{ fromLogo: true }}
      aria-label="CarVix"
    >
      {logo}
    </Link>
  );
}
