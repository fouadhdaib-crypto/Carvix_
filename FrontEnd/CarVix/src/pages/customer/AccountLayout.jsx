import { NavLink } from "react-router-dom";
import { UserRound, Settings, MapPin, CarFront } from "lucide-react";

export default function AccountLayout({ children }) {
  return (
    <div className="customer-account">
      <nav aria-label="My account">
        <NavLink to="/shop/profile">
          <UserRound /> My profile
        </NavLink>
        <NavLink to="/shop/garage">
          <CarFront /> Garage
        </NavLink>
        <NavLink to="/shop/addresses">
          <MapPin /> Addresses
        </NavLink>
        <NavLink to="/shop/settings">
          <Settings /> Settings
        </NavLink>
      </nav>
      <div>{children}</div>
    </div>
  );
}
