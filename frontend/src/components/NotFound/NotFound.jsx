import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '93vh',
        width: '100%',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        textAlign: 'center',
        padding: '2rem',
        transition: 'background-color 0.3s ease, color 0.3s ease',
      }}
    >
      <h1
        style={{
          fontSize: 'clamp(6rem, 20vw, 12rem)',
          margin: '0',
          fontWeight: '900',
          letterSpacing: '-0.05em',
          lineHeight: '1',
          color: 'var(--text-primary)',
        }}
      >
        404
      </h1>
      
      <p
        style={{
          fontSize: 'clamp(1rem, 2vw, 1.5rem)',
          margin: '1.5rem 0 3rem',
          fontWeight: '400',
          color: 'var(--text-secondary)',
          maxWidth: '400px',
        }}
      >
        No route found. The page you are looking for doesn't exist or has been moved.
      </p>
      
      <Link
        to="/"
        style={{
          display: 'inline-block',
          padding: '0.85rem 2rem',
          backgroundColor: 'var(--btn-primary-bg)',
          color: 'var(--btn-primary-text)',
          textDecoration: 'none',
          fontSize: '1rem',
          fontWeight: '600',
          borderRadius: '8px', // Changed from 2px to 8px to match your global button styles
          transition: 'background-color 0.2s ease, transform 0.2s ease',
          border: '1px solid var(--btn-primary-bg)',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--btn-primary-hover-bg)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--btn-primary-bg)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        Return Home
      </Link>
    </div>
  );
};

export default NotFound;