import React from "react";
import "./InfoCard.css";

export default function InfoCard({ title, value, icon }) {
  return (
    <div className="info-card">
      <div className="icon">{icon}</div>
      <div className="detail">
        <h3>{title}</h3>
        <p>{value}</p>
      </div>
    </div>
  );
}
