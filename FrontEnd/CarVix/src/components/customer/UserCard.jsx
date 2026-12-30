import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import "./profileCards.css";

export default function UserCard({ user, children }) {
  const [failedImage, setFailedImage] = useState(false);
  const photo = user.profile_image_url;

  return (
    <section className="account-card" aria-label="Account information">
      <div className="account-banner" />
      <div className="account-avatar">
        {photo && !failedImage ? (
          <img
            src={new URL(photo, "http://localhost:8000").href}
            alt={user.name}
            onError={() => setFailedImage(true)}
          />
        ) : (
          user.name.charAt(0).toUpperCase()
        )}
      </div>
      <h3>{user.name}</h3>
      <small>{user.role}</small>
      <dl>
        <dt>
          <Mail /> Email
        </dt>
        <dd>{user.email}</dd>
        <dt>
          <Phone /> Phone
        </dt>
        <dd>{user.phone || "Not provided"}</dd>
      </dl>
      {children}
    </section>
  );
}
