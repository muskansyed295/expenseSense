import React, { useState, useCallback } from 'react';
import Header from '../components/Header';
import ChartSummary from '../components/ChartSummary';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';

export default function Analytics() {
  // Optional local refreshKey state to trigger ChartSummary reload
  const [refreshKey, setRefreshKey] = useState(0);

  const reloadCharts = useCallback(() => setRefreshKey(k => k + 1), []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f0f4f8' }}>
      <Header />

      <Box sx={{ maxWidth: '1200px', mx: 'auto', mt: 4, p: 2 }}>
        <Card
          sx={{
            borderRadius: 3,
            bgcolor: 'rgba(255, 255, 255, 0.6)',
            backdropFilter: 'blur(8px)',
            boxShadow: 6,
            p: 3,
            transition: 'all 0.3s ease',
            '&:hover': { boxShadow: 12 },
          }}
        >
          <CardContent>
            <Typography
              variant="h5"
              sx={{ mb: 2, fontWeight: 'bold', color: '#4f46e5' }}
            >
              Analytics
            </Typography>

            {/* Optional button to refresh charts manually */}
            <Button
              variant="outlined"
              sx={{ mb: 3 }}
              onClick={reloadCharts}
            >
              Refresh Charts
            </Button>

            <ChartSummary refreshTrigger={refreshKey} />
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
