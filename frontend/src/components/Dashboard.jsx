import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { materialsAPI, machinesAPI, maintenanceAPI, purchaseRequestsAPI } from '../services/api';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalMaterials: 0,
    lowStockMaterials: 0,
    totalMachines: 0,
    maintenanceDue: 0,
    pendingPRs: 0,
    loading: true
  });

  const loadDashboardData = async () => {
    try {
      const promises = [];

      // Load data based on user role
      if (user.role === 'Inventory User' || user.role === 'Admin') {
        promises.push(
          materialsAPI.getAll().then(res => ({ type: 'materials', data: res.data.data })),
          materialsAPI.getLowStock().then(res => ({ type: 'lowStock', data: res.data.data }))
        );
      }

      if (user.role === 'Maintenance' || user.role === 'Admin') {
        promises.push(
          machinesAPI.getAll().then(res => ({ type: 'machines', data: res.data.data })),
          maintenanceAPI.getAll().then(res => ({ type: 'maintenance', data: res.data.data }))
        );
      }

      if (['PR Requester', 'Approver', 'Admin'].includes(user.role)) {
        promises.push(
          purchaseRequestsAPI.getAll({ status: 'Submitted' }).then(res => ({ type: 'prs', data: res.data.data }))
        );
      }

      const results = await Promise.all(promises);
      
      const newStats = { ...stats };
      results.forEach(result => {
        switch (result.type) {
          case 'materials':
            newStats.totalMaterials = result.data.length;
            break;
          case 'lowStock':
            newStats.lowStockMaterials = result.data.length;
            break;
          case 'machines':
            newStats.totalMachines = result.data.length;
            break;
          case 'maintenance':
            newStats.maintenanceDue = result.data.filter(log => log.status === 'Open').length;
            break;
          case 'prs':
            newStats.pendingPRs = result.data.length;
            break;
          default:
            break;
        }
      });

      newStats.loading = false;
      setStats(newStats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setStats(prev => ({ ...prev, loading: false }));
    }
  };
  
  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const getDashboardCards = () => {
    const cards = [];

    if (user.role === 'Inventory User' || user.role === 'Admin') {
      cards.push(
        {
          title: 'Total Materials',
          value: stats.totalMaterials,
          icon: '📦',
          color: 'bg-blue-500',
          link: '/materials'
        },
        {
          title: 'Low Stock Items',
          value: stats.lowStockMaterials,
          icon: '⚠️',
          color: 'bg-red-500',
          link: '/materials',
          urgent: stats.lowStockMaterials > 0
        }
      );
    }

    if (user.role === 'Maintenance' || user.role === 'Admin') {
      cards.push(
        {
          title: 'Total Machines',
          value: stats.totalMachines,
          icon: '⚙️',
          color: 'bg-green-500',
          link: '/machines'
        },
        {
          title: 'Maintenance Due',
          value: stats.maintenanceDue,
          icon: '🔧',
          color: 'bg-yellow-500',
          link: '/maintenance',
          urgent: stats.maintenanceDue > 0
        }
      );
    }

    if (['PR Requester', 'Approver', 'Admin'].includes(user.role)) {
      cards.push({
        title: 'Pending PRs',
        value: stats.pendingPRs,
        icon: '📋',
        color: 'bg-purple-500',
        link: '/purchase-requests',
        urgent: stats.pendingPRs > 0 && user.role === 'Approver'
      });
    }

    return cards;
  };

  const getQuickActions = () => {
    const actions = [];

    if (user.role === 'Inventory User' || user.role === 'Admin') {
      actions.push({
        title: 'Add Material',
        description: 'Add new raw material to inventory',
        icon: '➕',
        link: '/materials',
        color: 'bg-blue-50 border-blue-200 text-blue-700'
      });
    }

    if (user.role === 'Maintenance' || user.role === 'Admin') {
      actions.push({
        title: 'Log Maintenance',
        description: 'Record new maintenance activity',
        icon: '📝',
        link: '/maintenance',
        color: 'bg-green-50 border-green-200 text-green-700'
      });
    }

    if (['PR Requester', 'Admin'].includes(user.role)) {
      actions.push({
        title: 'Create PR',
        description: 'Submit new purchase request',
        icon: '🛒',
        link: '/purchase-requests',
        color: 'bg-purple-50 border-purple-200 text-purple-700'
      });
    }

    return actions;
  };

  if (stats.loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const dashboardCards = getDashboardCards();
  const quickActions = getQuickActions();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user.name}!
        </h1>
        <p className="text-gray-600">
          Here's an overview of your Steel Plant operations
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {dashboardCards.map((card, index) => (
          <Link
            key={index}
            to={card.link}
            className={`bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow ${
              card.urgent ? 'ring-2 ring-red-200 bg-red-50' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
              </div>
              <div className={`p-3 rounded-full ${card.color} text-white text-2xl`}>
                {card.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className={`p-4 rounded-lg border-2 border-dashed hover:bg-opacity-75 transition-colors ${action.color}`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{action.icon}</span>
                  <div>
                    <h3 className="font-medium">{action.title}</h3>
                    <p className="text-sm opacity-75">{action.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Summary */}
      <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">System Status</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Your Role: {user.role}</h3>
              <div className="space-y-2 text-sm text-gray-600">
                {user.role === 'Admin' && (
                  <p>✓ Full system access and management capabilities</p>
                )}
                {(user.role === 'Inventory User' || user.role === 'Admin') && (
                  <p>✓ Material inventory management</p>
                )}
                {(user.role === 'Maintenance' || user.role === 'Admin') && (
                  <p>✓ Machine and maintenance log management</p>
                )}
                {(['PR Requester', 'Approver', 'Admin'].includes(user.role)) && (
                  <p>✓ Purchase request {user.role === 'Approver' || user.role === 'Admin' ? 'approval' : 'creation'}</p>
                )}
              </div>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Quick Tips</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>💡 Check low stock alerts regularly</p>
                <p>💡 Schedule preventive maintenance</p>
                <p>💡 Submit PRs before deadlines</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;