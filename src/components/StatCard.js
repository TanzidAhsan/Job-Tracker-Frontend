import React from 'react';
import '../styles/components.css';

const StatCard = ({ title, value, color, Icon, icon }) => {
  return (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      {icon && <span className="stat-emoji-icon">{icon}</span>}
      {Icon && <Icon className="stat-icon" />}
      <div className="stat-content">
        <h4>{title}</h4>
        <p className="stat-value" style={{ color }}>
          {value}
        </p>
      </div>
    </div>
  );
};

export default StatCard;
