import React, { useEffect, useState } from 'react';
import {
  Alert,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Typography
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const getToken = () => {
  const storedJwt = localStorage.getItem('jwt');
  if (!storedJwt) return null;

  try {
    return JSON.parse(storedJwt);
  } catch {
    return storedJwt;
  }
};

// Users page: list of all members (signed-in users only).
export default function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();

    if (!token) {
      navigate('/signin');
      return;
    }

    axios.get('/api/users', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(response => setUsers(response.data))
      .catch(err => setError(err.response?.data?.message || 'Failed to load users.'));
  }, [navigate]);

  return (
    <Card sx={{ maxWidth: 600, margin: 'auto', mt: 8, mb: 4, p: 3, boxShadow: 3 }}>
      <CardContent>
        <Typography
          variant="h5"
          sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}
        >
          All Users
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <List>
          {users.map(user => (
            <ListItem key={user._id} divider>
              <ListItemText
                primary={user.name}
                secondary={`Joined ${new Date(user.createdAt).toLocaleDateString()}`}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}
