import React from 'react';
import { Link } from 'react-router-dom';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '80vh',
    textAlign: 'center',
  },
  heading: {
    fontSize: '6rem',
    margin: 0,
    color: '#555',
  },
  text: {
    fontSize: '1.5rem',
    color: '#777',
  },
  link: {
    marginTop: '1.5rem',
    padding: '0.75rem 1.5rem',
    color: '#fff',
    backgroundColor: '#007bff',
    borderRadius: '4px',
    textDecoration: 'none',
    fontWeight: '500',
  }
};

function NotFoundPage() {
  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>404</h1>
      <p style={styles.text}>页面未找到</p>
      <Link to="/" style={styles.link}>
        返回首页
      </Link>
    </div>
  );
}

export default NotFoundPage;