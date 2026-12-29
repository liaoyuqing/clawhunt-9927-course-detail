import { Link } from "react-router-dom";
import { brand } from "../lib/course";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <p className="site-footer__brand">{brand.name}</p>
          <p>{brand.tagline}</p>
          <p>{brand.positioning}</p>
        </div>
        <div>
          <nav aria-label="页脚导航">
            <ul className="site-footer__links">
              <li><Link to="/">课程概览</Link></li>
              <li><Link to="/outline">课程大纲</Link></li>
              <li><Link to="/reviews">学员评价</Link></li>
              <li><Link to="/enterprise">企业团购</Link></li>
            </ul>
          </nav>
          <p className="site-footer__disclaimer">
            本站为 Visual Coding 评测用虚构课程页面：岭风学堂、课程、讲师、学员评价与全部业务数字均为虚构，不对应任何真实机构或个人；页面不发起外部网络请求，不含真实支付。
          </p>
          <p>© 2026 岭风学堂（虚构） · 仅用于评测与教学</p>
        </div>
      </div>
    </footer>
  );
}
