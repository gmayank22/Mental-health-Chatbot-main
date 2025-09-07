'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  // Load history and theme from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('chatHistory');
    const savedTheme = localStorage.getItem('darkMode');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedTheme === 'true') setDarkMode(true);
  }, []);

  // Save history and theme to localStorage on update
  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const handleAsk = async () => {
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query };
    setHistory((prev) => [...prev, userMsg]);
    setLoading(true);
    setQuery('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: query }),
      });

      const data = await res.json();
      const botMsg = {
        sender: 'bot',
        text: data?.response || 'Sorry, no response.',
      };

      setHistory((prev) => [...prev, botMsg]);
    } catch (error) {
      setHistory((prev) => [
        ...prev,
        { sender: 'bot', text: '⚠️ Something went wrong.' },
      ]);
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        ...styles.page,
        backgroundColor: darkMode ? '#1c1c1c' : '#f5f7fa',
        color: darkMode ? '#f5f5f5' : '#333',
      }}
    >
      <div style={styles.header}>
        <h1 style={styles.title}>🧠 Mental Health Chatbot</h1>
        <button onClick={() => setDarkMode(!darkMode)} style={styles.toggle}>
          {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </div>

      <div
        style={{
          ...styles.chatbox,
          background: darkMode ? '#2a2a2a' : '#fff',
        }}
      >
        {history.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.message,
              ...(msg.sender === 'user'
                ? styles.userMsg
                : styles.botMsg),
              backgroundColor:
                msg.sender === 'user'
                  ? darkMode
                    ? '#394d35'
                    : '#DCF8C6'
                  : darkMode
                    ? '#3a3a3a'
                    : '#E3EAF1',
            }}
          >
            {msg.text}
          </div>
        ))}
        {loading && (
          <div style={{ ...styles.loading }}>
            Typing...
          </div>
        )}
      </div>

      <div style={styles.inputRow}>
        <textarea
          rows={2}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask anything about anxiety, wellness, etc."
          style={{
            ...styles.input,
            background: darkMode ? '#333' : '#fff',
            color: darkMode ? '#fff' : '#000',
            border: `1px solid ${darkMode ? '#555' : '#ccc'}`,
          }}
        />
        <button
          onClick={handleAsk}
          disabled={loading || !query.trim()}
          style={styles.button}
        >
          Send
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    padding: '2rem',
    fontFamily: 'Arial, sans-serif',
    boxSizing: 'border-box',
  },
  title: {
    fontSize: '1.8rem',
  },
  toggle: {
    padding: '0.4rem 1rem',
    marginLeft: '1rem',
    border: 'none',
    cursor: 'pointer',
    borderRadius: '5px',
    backgroundColor: '#4CAF50',
    color: '#fff',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
  },
  chatbox: {
    padding: '1rem',
    borderRadius: '10px',
    height: '400px',
    overflowY: 'auto',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
    marginBottom: '1rem',
  },
  message: {
    padding: '0.6rem 1rem',
    borderRadius: '15px',
    marginBottom: '0.6rem',
    maxWidth: '75%',
    wordBreak: 'break-word',
  },
  userMsg: {
    alignSelf: 'flex-end',
    marginLeft: 'auto',
  },
  botMsg: {
    alignSelf: 'flex-start',
    marginRight: 'auto',
  },
  inputRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  input: {
    flex: 1,
    padding: '0.8rem',
    fontSize: '1rem',
    borderRadius: '8px',
    border: '1px solid #ccc',
  },
  button: {
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    padding: '0.8rem 1.2rem',
    fontSize: '1rem',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  loading: {
    fontStyle: 'italic',
    opacity: 0.6,
  },
};
