/* eslint-disable react/no-unescaped-entities */
'use client'

import { useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '../lib/supabaseClient';
import { RefreshCw, Send, XCircle, CheckCircle, Search } from 'lucide-react';

// Helper: Format currency (PKR)
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return 'N/A';
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Helper: Format date nicely
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// --- Main Component ---
export default function DefaultersPage() {
  const [inspectors, setInspectors] = useState([]);
  const [selectedInspectors, setSelectedInspectors] = useState([]);
  const [defaulters, setDefaulters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDataFetched, setIsDataFetched] = useState(false);
  const [selectedDefaulters, setSelectedDefaulters] = useState([]);
  const [bulkMessageType, setBulkMessageType] = useState('defaulter');
  const [searchTerm, setSearchTerm] = useState('');

  // 1️⃣ Fetch unique inspectors
  useEffect(() => {
    const fetchInspectors = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('defaulters')
        .select('inspector')
        .neq('inspector', '')
        .not('inspector', 'is', null);

      if (error) {
        console.error('Error fetching inspectors:', error);
      } else {
        const unique = [...new Set(data.map((d) => d.inspector).filter(Boolean))];
        setInspectors(unique.sort());
      }
      setLoading(false);
    };

    fetchInspectors();
  }, []);

  // 2️⃣ Fetch defaulters by selected inspectors
  const fetchDefaulters = useCallback(async (inspectorList) => {
    if (inspectorList.length === 0) {
      setDefaulters([]);
      setSelectedDefaulters([]);
      setIsDataFetched(true);
      return;
    }

    setLoading(true);
    setSelectedDefaulters([]);

    const { data, error } = await supabase
      .from('defaulters')
      .select(`
        sr_no, ac_id, name, address, default_tel_no, e_code,
        disconnection_date, exchange_name, def_amount,
        nic, contact, inspector
      `)
      .in('inspector', inspectorList);

    if (error) {
      console.error('Error fetching defaulters:', error);
      alert(`❌ Error fetching defaulters: ${error.message}`);
      setDefaulters([]);
    } else {
      setDefaulters(data);
      setIsDataFetched(true);
    }

    setLoading(false);
  }, []);

  const handleApplyFilters = () => fetchDefaulters(selectedInspectors);
  const handleClearSelection = () => {
    setSelectedInspectors([]);
    setDefaulters([]);
    setSelectedDefaulters([]);
    setIsDataFetched(false);
  };

  // 3️⃣ Selection handlers
  const handleToggleDefaulter = (sr_no) => {
    setSelectedDefaulters((prev) =>
      prev.includes(sr_no) ? prev.filter((id) => id !== sr_no) : [...prev, sr_no]
    );
  };

  const handleToggleAll = () => {
    const visibleSrNos = filteredDefaulters.map((d) => d.sr_no);
    if (selectedDefaulters.length === visibleSrNos.length && visibleSrNos.length > 0)
      setSelectedDefaulters([]);
    else setSelectedDefaulters(visibleSrNos);
  };

  // 4️⃣ Send message logic
  const sendMessage = async (sr_no, type) => {
    const isConfirmed = window.confirm(
      `Confirm sending "${type.toUpperCase()}" notice to SR No: ${sr_no}?`
    );
    if (!isConfirmed) return;
    await sendBulkMessages([sr_no], type);
  };

  const sendBulkMessages = async (sr_nos, type) => {
    if (sr_nos.length === 0) return;

    const messages = sr_nos.map((sr_no) => ({
      defaulter_sr_no: sr_no,
      message_type: type,
      sent_status: 'false',
    }));

    const { error } = await supabase.from('messages').insert(messages);
    if (error) {
      alert(`❌ Error sending ${type.toUpperCase()} notices: ${error.message}`);
    } else {
      alert(`✅ ${sr_nos.length} ${type.toUpperCase()} notice(s) successfully sent!`);
      setSelectedDefaulters((prev) => prev.filter((id) => !sr_nos.includes(id)));
    }
  };

  const handleBulkSend = () => {
    if (selectedDefaulters.length === 0)
      return alert('Please select at least one defaulter.');

    const isConfirmed = window.confirm(
      `Confirm sending ${bulkMessageType.toUpperCase()} notice to ${selectedDefaulters.length} selected defaulter(s)?`
    );
    if (isConfirmed) sendBulkMessages(selectedDefaulters, bulkMessageType);
  };

  // 5️⃣ Search Filter
  const filteredDefaulters = useMemo(() => {
    if (!searchTerm) return defaulters;
    const lower = searchTerm.toLowerCase();
    return defaulters.filter(
      (d) =>
        d.name?.toLowerCase().includes(lower) ||
        d.sr_no?.toString().includes(lower) ||
        d.default_tel_no?.includes(lower) ||
        d.exchange_name?.toLowerCase().includes(lower) ||
        d.nic?.toLowerCase().includes(lower) ||
        d.contact?.toLowerCase().includes(lower) ||
        d.inspector?.toLowerCase().includes(lower)
    );
  }, [defaulters, searchTerm]);

  return (
    <div className="p-8 bg-gray-50 min-h-screen text-gray-800 font-sans">
      <h1 className="text-4xl font-extrabold text-blue-700 mb-8 border-b-4 border-blue-100 pb-3">
        Defaulters & Notices Management
      </h1>

      {/* Filter Controls */}
      <div className="bg-white p-6 rounded-xl shadow-xl border mb-10">
        <h2 className="text-2xl font-semibold mb-4">Filter Controls</h2>

        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Select Inspector(s)
            </label>
            <select
              multiple
              className="border p-3 rounded-lg w-full h-40 focus:ring-blue-500 bg-white"
              value={selectedInspectors}
              onChange={(e) =>
                setSelectedInspectors(Array.from(e.target.selectedOptions, (opt) => opt.value))
              }
              disabled={loading}
            >
              {loading ? (
                <option disabled>Loading...</option>
              ) : (
                inspectors.map((insp, idx) => (
                  <option key={idx} value={insp}>
                    {insp}
                  </option>
                ))
              )}
            </select>
            <p className="text-xs text-gray-500 mt-2">Hold Ctrl to select multiple.</p>
          </div>

          <div className="flex flex-col space-y-3 pt-8">
            <button
              className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-md"
              onClick={handleApplyFilters}
              disabled={selectedInspectors.length === 0 || loading}
            >
              <Search className="w-5 h-5 mr-2" />
              {loading ? 'Fetching...' : 'Apply Filters'}
            </button>
            <button
              className="flex items-center justify-center bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-lg shadow-md"
              onClick={handleClearSelection}
              disabled={loading}
            >
              <XCircle className="w-5 h-5 mr-2" />
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* --- Defaulters List --- */}
      <h2 className="text-3xl font-bold text-blue-700 mb-6">
        Defaulters List {isDataFetched && `(${filteredDefaulters.length})`}
      </h2>

      {loading && (
        <div className="text-center p-10 bg-white rounded-xl shadow-lg">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-3" />
          <p className="text-xl text-blue-600">Loading defaulters...</p>
        </div>
      )}

      {!loading && isDataFetched && defaulters.length > 0 && (
        <>
          {/* Bulk Action Bar */}
          <div className="flex justify-between items-center bg-white p-4 mb-4 rounded-lg shadow-md">
            <div className="flex items-center space-x-3 w-1/2">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by Name, Tel No, NIC, etc..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow border p-2 rounded-lg focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm">Send Notice Type:</span>
              <select
                value={bulkMessageType}
                onChange={(e) => setBulkMessageType(e.target.value)}
                className="border p-2 rounded-lg"
              >
                <option value="defaulter">Defaulter</option>
                <option value="warning">Warning</option>
                <option value="last">Last</option>
              </select>
              <button
                className="flex items-center bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-md"
                onClick={handleBulkSend}
                disabled={selectedDefaulters.length === 0}
              >
                <Send className="w-4 h-4 mr-2" />
                Send to {selectedDefaulters.length}
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto shadow-xl rounded-xl border">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="px-3 py-3">
                    <input
                      type="checkbox"
                      className="rounded"
                      checked={
                        selectedDefaulters.length === filteredDefaulters.length &&
                        filteredDefaulters.length > 0
                      }
                      onChange={handleToggleAll}
                    />
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Sr No</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">AC ID</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Name</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Address</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Tel No</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">E-Code</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Disconnection Date</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Exchange</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Amount</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">NIC</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Contact</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase">Inspector</th>
                  <th className="px-3 py-3 text-center text-xs font-bold uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDefaulters.map((d, index) => (
                  <tr
                    key={d.sr_no}
                    className={`text-sm ${
                      selectedDefaulters.includes(d.sr_no)
                        ? 'bg-blue-50'
                        : index % 2 === 0
                        ? 'bg-white'
                        : 'bg-gray-50'
                    }`}
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selectedDefaulters.includes(d.sr_no)}
                        onChange={() => handleToggleDefaulter(d.sr_no)}
                        className="rounded"
                      />
                    </td>
                    <td className="px-3 py-3 font-semibold">{d.sr_no}</td>
                    <td className="px-3 py-3">{d.ac_id || 'N/A'}</td>
                    <td className="px-3 py-3">{d.name}</td>
                    <td className="px-3 py-3 max-w-xs truncate">{d.address}</td>
                    <td className="px-3 py-3 text-blue-600 font-mono">{d.default_tel_no}</td>
                    <td className="px-3 py-3">{d.e_code || 'N/A'}</td>
                    <td className="px-3 py-3">{formatDate(d.disconnection_date)}</td>
                    <td className="px-3 py-3">{d.exchange_name}</td>
                    <td className="px-3 py-3 font-semibold text-red-600">{formatCurrency(d.def_amount)}</td>
                    <td className="px-3 py-3">{d.nic || 'N/A'}</td>
                    <td className="px-3 py-3">{d.contact || 'N/A'}</td>
                    <td className="px-3 py-3">{d.inspector}</td>
                    <td className="px-3 py-3 text-center">
                      <div className="flex justify-center space-x-2">
                        <button
                          className="text-xs bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-full"
                          onClick={() => sendMessage(d.sr_no, 'defaulter')}
                        >
                          Defaulter
                        </button>
                        <button
                          className="text-xs bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded-full"
                          onClick={() => sendMessage(d.sr_no, 'warning')}
                        >
                          Warning
                        </button>
                        <button
                          className="text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-full"
                          onClick={() => sendMessage(d.sr_no, 'last')}
                        >
                          Last
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredDefaulters.length === 0 && searchTerm && (
                  <tr>
                    <td colSpan="14" className="text-center py-4 text-lg text-red-500">
                      No results found for "{searchTerm}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
