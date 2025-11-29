import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { registerRequest } from '../utils/api';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  Link,
} from '@mui/material';

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !email || !password) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    try {
      const data = await registerRequest(name, email, password);

      if (data?.token || data?.message === 'User created') {
        navigate('/login');
      } else {
        setError(data?.message || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 400,
          borderRadius: 4,
          bgcolor: 'rgba(255, 255, 255, 0.7)',
          backdropFilter: 'blur(8px)',
          boxShadow: 6,
          p: 3,
          transition: 'all 0.3s ease',
          '&:hover': { boxShadow: 12 },
        }}
      >
        <CardContent>
          <Typography
            variant="h4"
            align="center"
            gutterBottom
            sx={{ color: '#d63384', fontWeight: 'bold', mb: 3 }}
          >
            Create Account
          </Typography>

          <Stack spacing={2} component="form" onSubmit={submit}>
            <TextField
              label="Name"
              type="text"
              variant="outlined"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              variant="outlined"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
            />

            {error && <Alert severity="error">{error}</Alert>}

            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{
                mt: 1,
                py: 1.5,
                fontWeight: 'bold',
                background: 'linear-gradient(90deg, #f472b6, #a78bfa, #6366f1)',
                '&:hover': {
                  background: 'linear-gradient(90deg, #ec4899, #8b5cf6, #4f46e5)',
                },
              }}
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </Stack>

          <Typography variant="body2" align="center" sx={{ mt: 3, color: '#4f46e5' }}>
            Already have an account?{' '}
            <Link
              component={RouterLink}
              to="/login"
              sx={{ color: '#f472b6', fontWeight: 'medium', textDecoration: 'underline' }}
            >
              Login
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
