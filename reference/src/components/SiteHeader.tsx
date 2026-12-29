import { Link, NavLink } from "react-router-dom";
import { brand } from "../lib/course";

const NAV_ITEMS = [
  { to: "/", label: "课程概览", end: true },
  { to: "/outline", label: "课程大纲", end: false },
  { to: "/reviews", label: "学员评价", end: false },
  { to: "/enterprise", label: "企业团购", end: false },
];

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand" aria-label={`${brand.name} 首页`}>
          <span className="brand__mark" aria-hidden="true">岭</span>
          <span className="brand__name">{brand.name}</span>
        </Link>
        <nav aria-label="主导航" className="site-nav">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => (isActive ? "nav-link nav-link--active" : "nav-link")}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Link to="/enterprise?step=1" className="btn btn--primary btn--small header-cta">
          立即报名
        </Link>
      </div>
    </header>
  );
}
