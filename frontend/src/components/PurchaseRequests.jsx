import React, { useState, useEffect } from 'react';
import { purchaseRequestsAPI } from '../services/api';

const PurchaseRequests = ({ user }) => {
  const [prs, setPrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPR, setEditingPR] = useState(null);
  const [formData, setFormData] = useState({
    department: '',
    prType: 'Material',
    itemName: '',
    quantity: '',
    estimatedCost: '',
    justification: '',
    requiredByDate: '',
    priority: 'Medium'
  });
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadPurchaseRequests();
  }, []);

  const loadPurchaseRequests = async () => {
    try {
      const response = await purchaseRequestsAPI.getAll();
      setPrs(response.data.data);
    } catch (error) {
      console.error('Error loading purchase requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPR) {
        await purchaseRequestsAPI.update(editingPR._id, formData);
      } else {
        await purchaseRequestsAPI.create(formData);
      }
      loadPurchaseRequests();
      resetForm();
    } catch (error) {
      console.error('Error saving purchase request:', error);
    }
  };

  const handleEdit = (pr) => {
    setEditingPR(pr);
    setFormData({
      department: pr.department,
      prType: pr.prType,
      itemName: pr.itemName,
      quantity: pr.quantity,
      estimatedCost: pr.estimatedCost || '',
      justification: pr.justification,
      requiredByDate: pr.requiredByDate ? pr.requiredByDate.split('T')[0] : '',
      priority: pr.priority
    });
    setShowForm(true);
  };

  const handleStatusUpdate = async (prId, newStatus, comment = '') => {
    try {
      await purchaseRequestsAPI.update(prId, { 
        status: newStatus,
        approverComment: comment
      });
      loadPurchaseRequests();
    } catch (error) {
      console.error('Error updating PR status:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this purchase request?')) {
      try {
        await purchaseRequestsAPI.delete(id);
        loadPurchaseRequests();
      } catch (error) {
        console.error('Error deleting purchase request:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      department: '',
      prType: 'Material',
      itemName: '',
      quantity: '',
      estimatedCost: '',
      justification: '',
      requiredByDate: '',
      priority: 'Medium'
    });
    setEditingPR(null);
    setShowForm(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Draft':
        return 'bg-gray-100 text-gray-800';
      case 'Submitted':
        return 'bg-blue-100 text-blue-800';
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Ordered':
        return 'bg-purple-100 text-purple-800';
      case 'Received':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Urgent':
        return 'bg-red-100 text-red-800';
      case 'High':
        return 'bg-orange-100 text-orange-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canEdit = (pr) => {
    if (user.role === 'Admin') return true;
    if (user.role === 'PR Requester' && pr.requesterId._id === user._id && pr.status === 'Draft') return true;
    return false;
  };

  const canDelete = (pr) => {
    if (user.role === 'Admin') return true;
    if (user.role === 'PR Requester' && pr.requesterId._id === user._id && pr.status === 'Draft') return true;
    return false;
  };

  const canApprove = () => {
    return user.role === 'Admin' || user.role === 'Approver';
  };

  const filteredPRs = prs.filter(pr => {
    if (filterStatus === 'all') return true;
    return pr.status === filterStatus;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="bg-white shadow rounded-lg p-6">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Purchase Requests</h1>
        {(user.role === 'PR Requester' || user.role === 'Admin') && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create PR</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex space-x-2">
          {['all', 'Draft', 'Submitted', 'Approved', 'Rejected', 'Ordered', 'Received'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterStatus === status
                  ? 'bg-primary-100 text-primary-700 border border-primary-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {status === 'all' ? 'All' : status} ({status === 'all' ? prs.length : prs.filter(p => p.status === status).length})
            </button>
          ))}
        </div>
      </div>

      {/* Purchase Requests Table */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Requester
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Required By
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPRs.map((pr) => (
                <tr key={pr._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{pr.itemName}</div>
                      <div className="text-sm text-gray-500">{pr.prType} • {pr.department}</div>
                      {pr.estimatedCost && (
                        <div className="text-sm text-gray-500">Est. ${pr.estimatedCost}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{pr.requesterName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {pr.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(pr.priority)}`}>
                      {pr.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(pr.status)}`}>
                      {pr.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(pr.requiredByDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      {canEdit(pr) && (
                        <button
                          onClick={() => handleEdit(pr)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          Edit
                        </button>
                      )}
                      
                      {pr.status === 'Draft' && (user.role === 'PR Requester' || user.role === 'Admin') && pr.requesterId._id === user._id && (
                        <button
                          onClick={() => handleStatusUpdate(pr._id, 'Submitted')}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Submit
                        </button>
                      )}
                      
                      {pr.status === 'Submitted' && canApprove() && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(pr._id, 'Approved')}
                            className="text-green-600 hover:text-green-900"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              const comment = prompt('Rejection reason:');
                              if (comment) handleStatusUpdate(pr._id, 'Rejected', comment);
                            }}
                            className="text-red-600 hover:text-red-900"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      
                      {pr.status === 'Approved' && (user.role === 'Admin') && (
                        <button
                          onClick={() => handleStatusUpdate(pr._id, 'Ordered')}
                          className="text-purple-600 hover:text-purple-900"
                        >
                          Mark as Ordered
                        </button>
                      )}
                      
                      {pr.status === 'Ordered' && (user.role === 'Admin') && (
                        <button
                          onClick={() => handleStatusUpdate(pr._id, 'Received')}
                          className="text-green-600 hover:text-green-900"
                        >
                          Mark as Received
                        </button>
                      )}
                      
                      {canDelete(pr) && (
                        <button
                          onClick={() => handleDelete(pr._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                {editingPR ? 'Edit Purchase Request' : 'Create New Purchase Request'}
              </h2>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PR Type *
                  </label>
                  <select
                    required
                    value={formData.prType}
                    onChange={(e) => setFormData({ ...formData, prType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="Material">Material</option>
                    <option value="Machine">Machine</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.itemName}
                  onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estimated Cost (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.estimatedCost}
                    onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Required By Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.requiredByDate}
                    onChange={(e) => setFormData({ ...formData, requiredByDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority *
                  </label>
                  <select
                    required
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Justification *
                </label>
                <textarea
                  required
                  value={formData.justification}
                  onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Explain why this purchase is needed..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {editingPR ? 'Update' : 'Create'} PR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseRequests;