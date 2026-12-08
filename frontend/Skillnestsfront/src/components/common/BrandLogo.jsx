import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import "./BrandLogo.css";

export default function BrandLogo({ className = "" }) {
  return (
    <Link to="/" className={`brand-logo ${className}`.trim()}>
      <span className="brand-logo-mark">
        <GraduationCap size={22} aria-hidden="true" />
      </span>
      <span className="brand-logo-name">SkillNest</span>
    </Link>
  );
}
