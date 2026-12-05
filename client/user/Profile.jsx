import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  List,
  ListItem,
  ListItemText,
  TextField,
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

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [values, setValues] = useState({ name: '', email: '' });
  const [passwordValues, setPasswordValues] = useState({
    currentPassword: '',
    newPassword: ''
  });

  useEffect(() => {
    const token = getToken();

    if (!token) {
      navigate('/signin');
      return;
    }

    axios.get('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(response => {
        setUser(response.data);
        setLoading(false);
      })
      .catch(err => {
        if (err.response?.status === 401) {
          localStorage.removeItem('jwt');
          localStorage.removeItem('user');
          navigate('/signin');
        } else {
          setError(err.response?.data?.message || 'Failed to load user profile.');
          setLoading(false);
        }
      });
  }, [navigate]);

  const handleOpenEdit = () => {
    setValues({ name: user?.name || '', email: user?.email || '' });
    setError('');
    setSuccess('');
    setEditOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues(previous => ({ ...previous, [name]: value }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!values.name.trim() || !values.email.trim()) {
      setError('Name and email are required.');
      return;
    }

    const token = getToken();
    if (!token) {
      navigate('/signin');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await axios.put(
        '/api/auth/me',
        { name: values.name.trim(), email: values.email.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUser(previous => ({ ...previous, ...response.data }));
      localStorage.setItem('user', JSON.stringify(response.data));
      setEditOpen(false);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update your profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPasswordChange = () => {
    setPasswordValues({ currentPassword: '', newPassword: '' });
    setError('');
    setEditOpen(false);
    setPasswordOpen(true);
  };

  const handlePasswordInputChange = (event) => {
    const { name, value } = event.target;
    setPasswordValues(previous => ({ ...previous, [name]: value }));
  };

  const handleClosePasswordChange = () => {
    if (passwordSaving) return;
    setPasswordOpen(false);
    setPasswordValues({ currentPassword: '', newPassword: '' });
    setEditOpen(true);
    setError('');
  };

  const handlePasswordUpdate = async (event) => {
    event.preventDefault();
    if (!passwordValues.currentPassword || !passwordValues.newPassword) {
      setError('Enter your current password and a new password.');
      return;
    }
    if (passwordValues.newPassword.length < 6) {
      setError('The new password must be at least 6 characters.');
      return;
    }

    const token = getToken();
    if (!token) {
      navigate('/signin');
      return;
    }

    setPasswordSaving(true);
    setError('');

    try {
      await axios.put(
        '/api/auth/me/password',
        passwordValues,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPasswordOpen(false);
      setPasswordValues({ currentPassword: '', newPassword: '' });
      setSuccess('Password updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update your password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const token = getToken();
    if (!token) {
      navigate('/signin');
      return;
    }

    setDeleting(true);
    setError('');

    try {
      await axios.delete('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      localStorage.removeItem('jwt');
      localStorage.removeItem('user');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete your account.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card sx={{
      maxWidth: 600,
      margin: 'auto',
      mt: 8,
      mb: 4,
      p: 3,
      boxShadow: 3
    }}>
      <CardContent>
        <Typography
          variant="h5"
          sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}
        >
          Profile & Account Management
        </Typography>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress />
          </Box>
        )}

        {error && !editOpen && !passwordOpen && !deleteOpen && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {!loading && user && (
          <>
            <List dense>
              <ListItem>
                <ListItemText primary="Full Name" secondary={user.name || 'N/A'} />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText primary="Email Address" secondary={user.email || 'N/A'} />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Joined Date"
                  secondary={user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : 'N/A'}
                />
              </ListItem>
            </List>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 3 }}>
              <Button variant="outlined" onClick={handleOpenEdit}>
                Edit Profile
              </Button>
              <Button
                color="error"
                variant="contained"
                onClick={() => {
                  setError('');
                  setDeleteOpen(true);
                }}
              >
                Delete Account
              </Button>
            </Box>
          </>
        )}
      </CardContent>

      <Dialog
        open={editOpen}
        onClose={() => {
          if (!saving) setEditOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleUpdate}>
          <DialogTitle sx={{ fontWeight: 'bold', color: '#000000' }}>
            Edit Profile
          </DialogTitle>
          <DialogContent>
            <TextField
              name="name"
              label="Full Name"
              value={values.name}
              onChange={handleChange}
              fullWidth
              required
              margin="normal"
            />
            <TextField
              name="email"
              label="Email Address"
              type="email"
              value={values.email}
              onChange={handleChange}
              fullWidth
              required
              margin="normal"
            />
            <Button
              onClick={handleOpenPasswordChange}
              variant="outlined"
              fullWidth
              sx={{ mt: 2 }}
              disabled={saving}
            >
              Change Password
            </Button>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setEditOpen(false)} color="inherit" disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={passwordOpen}
        onClose={handleClosePasswordChange}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handlePasswordUpdate}>
          <DialogTitle sx={{ fontWeight: 'bold', color: '#000000' }}>
            Change Password
          </DialogTitle>
          <DialogContent>
            <TextField
              name="currentPassword"
              label="Current Password"
              type="password"
              value={passwordValues.currentPassword}
              onChange={handlePasswordInputChange}
              autoComplete="current-password"
              fullWidth
              required
              margin="normal"
            />
            <TextField
              name="newPassword"
              label="New Password"
              type="password"
              value={passwordValues.newPassword}
              onChange={handlePasswordInputChange}
              autoComplete="new-password"
              fullWidth
              required
              margin="normal"
              helperText="Use at least 6 characters."
            />
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={handleClosePasswordChange} color="inherit" disabled={passwordSaving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={passwordSaving}>
              {passwordSaving ? 'Updating...' : 'Update Password'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: '#000000' }}>
          Delete Account?
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Deleting your account will also delete every study group you own and
            remove you from all other groups you joined. This action cannot be undone.
          </Alert>
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit" disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteAccount}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete Account'}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
