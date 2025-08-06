/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrash,
  faDownload,
  faSearch,
  faUsers,
  faChartPie,
  faUserPlus,
  faFilter,
  faCalendarAlt,
  faEnvelope,
  faPhone,
  faHistory,
  faUserShield,
  faUserTie,
  faUserCheck,
  faSortAmountDown,
  faSortAmountUp,
  faCheckCircle,
  faExclamationCircle,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import img from "../../../assets/pictures/Sorghum-1.jpg";
import Logo from "../../../assets/pictures/minagri.jpg";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-white bg-gray-800 rounded-lg">
          <h3 className="font-semibold">Something went wrong</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Summary Card Component
const SummaryCard = ({ icon, title, value, bgColor, textColor }) => (
  <div
    className={`${bgColor} rounded-lg shadow-xl p-5 border-l-4 border-gray-300 flex items-center justify-between transition-all duration-300 hover:translate-y-[-3px] backdrop-blur-sm bg-opacity-80`}
  >
    <div>
      <p className="text-gray-600 text-xs uppercase tracking-wider mb-1">
        {title}
      </p>
      <p className={`text-2xl font-mono font-bold ${textColor}`}>{value}</p>
    </div>
    <div className={`${textColor} bg-opacity-10 p-4 rounded-full`}>
      <FontAwesomeIcon icon={icon} size="lg" />
    </div>
  </div>
);

function Users() {
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredData, setFilteredData] = useState("");
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [filters, setFilters] = useState({
    role: "",
    dateFrom: "",
    dateTo: "",
    sortField: "created_at",
    sortDirection: "desc",
  });
  const navigate = useNavigate();

  const COLORS = ['#4B5563', '#6B7280', '#9CA3AF'];
  const token = localStorage.getItem("token");

  // Add these classes to headings
  const headingClasses = "font-sans font-medium tracking-tight";
  // For data values
  const dataValueClass = "font-mono text-lg";

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData
      ? JSON.parse(storedUserData).access_token
      : null;
    if (!accessToken) {
      navigate("/login");
      return;
    }
    handleFetch();
  }, [navigate]);

  const handleFetch = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://127.0.0.1:8000/users/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserData(Array.isArray(res.data.users) ? res.data.users : []);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Do you want to delete this user?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await handleFetch();
      setMessage("User deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      setMessage(err.response?.data.message || "An error occurred");
      setMessageType("error");
    }
  };

// Enhanced handleDownload object with improved report formatting using filtered data
const handleDownload = {
  PDF: () => {
    const doc = new jsPDF();
    
    // Add logo at top left
    doc.addImage(Logo, 'PNG', 15, 10, 25, 25);
    
    // Header - Ministry title
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('REPUBLIC OF RWANDA', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text('MINISTRY OF AGRICULTURE AND ANIMAL RESOURCES', 105, 28, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('USER MANAGEMENT SYSTEM', 105, 36, { align: 'center' });
    
    // Report title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('USER MANAGEMENT REPORT', 105, 50, { align: 'center' });
    
    // Horizontal line
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(15, 55, 195, 55);
    
    // Report metadata section
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    const fromDate = filters.dateFrom ? new Date(filters.dateFrom).toLocaleDateString() : 'All Time';
    const toDate = filters.dateTo ? new Date(filters.dateTo).toLocaleDateString() : 'All Time';
    
    doc.text('REPORT DETAILS', 15, 65);
    doc.text(`Report Type: Comprehensive User Analysis`, 20, 72);
    doc.text(`Date Range: ${fromDate} - ${toDate}`, 20, 78);
    doc.text(`Generated On: ${currentDate} at ${currentTime}`, 20, 84);
    doc.text(`Generated By: Admin User`, 20, 90);
    doc.text(`Total Records: ${filteredSortedData.length}`, 20, 96);
    
    // Applied filters section
    if (filters.role || searchQuery) {
      doc.text('APPLIED FILTERS', 15, 106);
      let yPos = 113;
      if (filters.role) {
        doc.text(`• Role Filter: ${getRoleDisplayName(filters.role)}`, 20, yPos);
        yPos += 6;
      }
      if (searchQuery) {
        doc.text(`• Search Query: "${searchQuery}"`, 20, yPos);
        yPos += 6;
      }
    }
    
    // Summary Statistics section
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('SUMMARY STATISTICS', 15, 125);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    // Calculate filtered statistics
    const filteredStats = {
      total: filteredSortedData.length,
      admins: filteredSortedData.filter(u => u.role === 'admin').length,
      farmers: filteredSortedData.filter(u => u.role === 'farmer').length,
      users: filteredSortedData.filter(u => u.role === 'user').length,
      newUsersLast30Days: filteredSortedData.filter((user) => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return new Date(user.created_at) >= thirtyDaysAgo;
      }).length
    };
    
    // Create summary boxes
    const summaryBoxes = [
      { label: 'Total Users', value: filteredStats.total, x: 20, y: 135 },
      { label: 'Administrators', value: filteredStats.admins, x: 70, y: 135 },
      { label: 'Farmers', value: filteredStats.farmers, x: 120, y: 135 },
      { label: 'Regular Users', value: filteredStats.users, x: 170, y: 135 }
    ];
    
    summaryBoxes.forEach(box => {
      // Draw box
      doc.setDrawColor(100, 100, 100);
      doc.setFillColor(245, 245, 245);
      doc.rect(box.x, box.y, 40, 20, 'FD');
      
      // Add text
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(box.value.toString(), box.x + 20, box.y + 10, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(box.label, box.x + 20, box.y + 16, { align: 'center' });
    });
    
    // Recent activity summary
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`New Users (Last 30 Days): ${filteredStats.newUsersLast30Days}`, 20, 170);
    
    // User Details Table
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('DETAILED USER LIST', 15, 185);
    
    // Prepare table data from filtered results
    const tableData = filteredSortedData.map((user, index) => [
      index + 1,
      user.phone_number || 'N/A',
      user.email || 'N/A',
      getRoleDisplayName(user.role),
      new Date(user.created_at).toLocaleDateString(),
      'Active'
    ]);
    
    doc.autoTable({
      head: [['#', 'Phone Number', 'Email', 'Role', 'Created Date', 'Status']],
      body: tableData,
      startY: 195,
      theme: 'striped',
      headStyles: { 
        fillColor: [75, 85, 99],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 15, right: 15 },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 15 },
        1: { cellWidth: 35 },
        2: { cellWidth: 45 },
        3: { cellWidth: 25 },
        4: { cellWidth: 30 },
        5: { halign: 'center', cellWidth: 25 }
      }
    });
    
    // Footer
    const finalY = doc.lastAutoTable.finalY || 250;
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.3);
    doc.line(15, finalY + 10, 195, finalY + 10);
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('This report contains confidential information. Handle with care.', 15, finalY + 18);
    doc.text(`Page 1 of 1 | Generated by User Management System`, 195, finalY + 18, { align: 'right' });
    
    const fileName = `user-report-${currentDate.replace(/\//g, '-')}-${currentTime.replace(/:/g, '-')}.pdf`;
    doc.save(fileName);
  },
  
  Excel: () => {
    const workbook = XLSX.utils.book_new();
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    
    // Calculate filtered statistics
    const filteredStats = {
      total: filteredSortedData.length,
      admins: filteredSortedData.filter(u => u.role === 'admin').length,
      farmers: filteredSortedData.filter(u => u.role === 'farmer').length,
      users: filteredSortedData.filter(u => u.role === 'user').length,
      newUsersLast30Days: filteredSortedData.filter((user) => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return new Date(user.created_at) >= thirtyDaysAgo;
      }).length
    };
    
    // Summary sheet with filtered data
    const summaryData = [
      ['USER MANAGEMENT REPORT'],
      ['MINISTRY OF AGRICULTURE AND ANIMAL RESOURCES'],
      [''],
      ['REPORT DETAILS'],
      ['Report Type:', 'Comprehensive User Analysis'],
      ['Date Range:', `${filters.dateFrom || 'All Time'} - ${filters.dateTo || 'All Time'}`],
      ['Generated On:', `${currentDate} at ${currentTime}`],
      ['Generated By:', 'Admin User'],
      ['Total Records:', filteredStats.total],
      [''],
      ['APPLIED FILTERS'],
      ['Role Filter:', filters.role ? getRoleDisplayName(filters.role) : 'All Roles'],
      ['Search Query:', searchQuery || 'None'],
      ['Sort By:', `${filters.sortField} (${filters.sortDirection})`],
      [''],
      ['SUMMARY STATISTICS'],
      ['Total Users:', filteredStats.total],
      ['Administrators:', filteredStats.admins],
      ['Farmers:', filteredStats.farmers],
      ['Regular Users:', filteredStats.users],
      ['New Users (Last 30 Days):', filteredStats.newUsersLast30Days]
    ];
    
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Style the summary sheet
    summarySheet['!cols'] = [{ wch: 25 }, { wch: 30 }];
    
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Report Summary');
    
    // User details sheet with filtered data
    const userDetailsData = filteredSortedData.map((user, index) => ({
      '#': index + 1,
      'Phone Number': user.phone_number || 'N/A',
      'Email': user.email || 'N/A',
      'Role': getRoleDisplayName(user.role),
      'Created Date': new Date(user.created_at).toLocaleDateString(),
      'Status': 'Active'
    }));
    
    const userSheet = XLSX.utils.json_to_sheet(userDetailsData);
    
    // Auto-fit columns
    userSheet['!cols'] = [
      { wch: 5 }, { wch: 20 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 10 }
    ];
    
    XLSX.utils.book_append_sheet(workbook, userSheet, 'User Details');
    
    const fileName = `user-report-${currentDate.replace(/\//g, '-')}-${currentTime.replace(/:/g, '-')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },
  
  CSV: () => {
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    
    // Calculate filtered statistics
    const filteredStats = {
      total: filteredSortedData.length,
      admins: filteredSortedData.filter(u => u.role === 'admin').length,
      farmers: filteredSortedData.filter(u => u.role === 'farmer').length,
      users: filteredSortedData.filter(u => u.role === 'user').length
    };
    
    const headers = ['#', 'Phone Number', 'Email', 'Role', 'Created Date', 'Status'];
    const csvData = filteredSortedData.map((user, index) => [
      index + 1,
      user.phone_number || 'N/A',
      user.email || 'N/A',
      getRoleDisplayName(user.role),
      new Date(user.created_at).toLocaleDateString(),
      'Active'
    ]);
    
    const csvContent = [
      ['USER MANAGEMENT REPORT'],
      ['MINISTRY OF AGRICULTURE AND ANIMAL RESOURCES'],
      [''],
      ['REPORT DETAILS'],
      ['Report Type:', 'Comprehensive User Analysis'],
      ['Date Range:', `${filters.dateFrom || 'All Time'} - ${filters.dateTo || 'All Time'}`],
      ['Generated On:', `${currentDate} at ${currentTime}`],
      ['Total Records:', filteredStats.total],
      [''],
      ['APPLIED FILTERS'],
      ['Role Filter:', filters.role ? getRoleDisplayName(filters.role) : 'All Roles'],
      ['Search Query:', searchQuery || 'None'],
      [''],
      ['SUMMARY STATISTICS'],
      ['Total Users:', filteredStats.total],
      ['Administrators:', filteredStats.admins],
      ['Farmers:', filteredStats.farmers],
      ['Regular Users:', filteredStats.users],
      [''],
      ['DETAILED USER LIST'],
      headers,
      ...csvData
    ].map(row => Array.isArray(row) ? row.join(',') : row).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const fileName = `user-report-${currentDate.replace(/\//g, '-')}-${currentTime.replace(/:/g, '-')}.csv`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};

  const getRoleDisplayName = (role) =>
    ({
      admin: "Admin",
      farmer: "Farmer",
      user: "User",
    }[role] || role);

  const getRoleBadgeClass = (role) => {
    const classes = {
      admin: "bg-gray-800 text-white",
      farmer: "bg-gray-700 text-white",
      user: "bg-gray-600 text-white",
    };
    return classes[role] || "bg-gray-500 text-white";
  };

  const getRoleIcon = (role) => {
    const icons = {
      admin: faUserShield,
      farmer: faUserCheck,
      user: faUsers,
    };
    return icons[role] || faUsers;
  };

  // Filter and sort data
 const filteredSortedData = useMemo(() => {
  return userData
    .filter((user) => {
      const matchesSearch = [
        user.phone_number,
        user.role,
        user.email,
        user.created_at,
      ].some((field) =>
        field?.toLowerCase().includes(searchQuery.toLowerCase())
      );

      const matchesRole = !filters.role || user.role === filters.role;

      const createdDate = new Date(user.created_at);
      // Reset time to start of day for accurate date comparison
      createdDate.setHours(0, 0, 0, 0);
      
      const fromDate = filters.dateFrom ? new Date(filters.dateFrom) : null;
      const toDate = filters.dateTo ? new Date(filters.dateTo) : null;
      
      if (fromDate) {
        fromDate.setHours(0, 0, 0, 0);
      }
      if (toDate) {
        toDate.setHours(23, 59, 59, 999); // End of day
      }

      const matchesDateFrom = !fromDate || createdDate >= fromDate;
      const matchesDateTo = !toDate || createdDate <= toDate;

      return matchesSearch && matchesRole && matchesDateFrom && matchesDateTo;
    })
    .sort((a, b) => {
      const fieldA = a[filters.sortField];
      const fieldB = b[filters.sortField];

      // Handle date sorting specifically
      if (filters.sortField === 'created_at') {
        const dateA = new Date(fieldA);
        const dateB = new Date(fieldB);
        
        if (filters.sortDirection === "asc") {
          return dateA - dateB;
        } else {
          return dateB - dateA;
        }
      }

      // Handle other field sorting
      if (filters.sortDirection === "asc") {
        return fieldA < fieldB ? -1 : fieldA > fieldB ? 1 : 0;
      } else {
        return fieldA > fieldB ? -1 : fieldA < fieldB ? 1 : 0;
      }
    });
}, [userData, searchQuery, filters]);

  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    const roleCounts = userData.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    const newUsersLast30Days = userData.filter((user) => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(user.created_at) >= thirtyDaysAgo;
    }).length;

    return {
      total: userData.length,
      admins: roleCounts.admin || 0,
      farmers: roleCounts.farmer || 0,
      newUsersLast30Days,
    };
  }, [userData]);

  const renderCharts = () => {
    if (!userData.length) return null;

    const roleData = Object.entries(
      userData.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
      }, {})
    ).map(([role, value]) => ({ name: getRoleDisplayName(role), value }));

    const userGrowthData = Object.entries(
      userData.reduce((acc, user) => {
        const date = new Date(user.created_at).toLocaleDateString();
        acc[date] = acc[date] || { total: 0, admin: 0, farmer: 0 };
        acc[date].total += 1;
        acc[date][user.role] += 1;
        return acc;
      }, {})
    )
      .map(([date, counts]) => ({
        date,
        total: counts.total,
        admin: counts.admin || 0,
        farmer: counts.farmer || 0,
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return (
      <div className="w-full lg:w-1/3 space-y-6">
        <ErrorBoundary>
          <div className="bg-white bg-opacity-90 p-6 rounded-lg shadow-lg border border-gray-200 h-72">
            <h3 className="text-sm font-semibold mb-4 text-gray-800 flex items-center">
              <FontAwesomeIcon icon={faChartPie} className="mr-2" />
              User Role Distribution
            </h3>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={roleData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={{
                    position: "outside",
                    offset: 10,
                    fill: "#374151",
                  }}
                >
                  {roleData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#d1d5db",
                    color: "#374151",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ color: "#374151" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ErrorBoundary>

        <ErrorBoundary>
          <div className="bg-white bg-opacity-90 p-6 rounded-lg shadow-lg border border-gray-200 h-72">
            <h3 className="text-sm font-semibold mb-4 text-gray-800 flex items-center">
              <FontAwesomeIcon icon={faUsers} className="mr-2" />
              User Growth Trend
            </h3>
            <ResponsiveContainer>
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
                <XAxis
                  dataKey="date"
                  padding={{ left: 20, right: 20 }}
                  tick={{ fontSize: 11, fill: "#4b5563" }}
                  stroke="#9ca3af"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#4b5563" }}
                  padding={{ top: 20, bottom: 20 }}
                  stroke="#9ca3af"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#d1d5db",
                    borderRadius: "0.5rem",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ color: "#4b5563" }}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#4b5563"
                  strokeWidth={2}
                  name="Total Users"
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="admin"
                  stroke="#1f2937"
                  strokeWidth={2}
                  name="Admins"
                />
                <Line
                  type="monotone"
                  dataKey="farmer"
                  stroke="#6b7280"
                  strokeWidth={2}
                  name="Farmers"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ErrorBoundary>
      </div>
    );
  };

  const currentUsers = filteredSortedData.slice(
    (currentPage - 1) * usersPerPage,
    currentPage * usersPerPage
  );

  const containerClasses = "transition-all duration-300 ease-in-out";

  const showToast = (message, type) => {
    setMessage(message);
    setMessageType(type);
    setTimeout(() => setMessage(""), 5000); // Auto-dismiss after 5 seconds
  };

  const SkeletonLoader = () => (
    <div className="animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-200 rounded-lg shadow-lg p-5 h-24" />
        ))}
      </div>
      <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
        <div className="h-8 bg-gray-200 rounded mb-6 w-3/4" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 rounded" />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <ErrorBoundary>
      <div 
        className="p-6 min-h-screen"
        style={{
          backgroundImage: `url(${img})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="mb-6 p-6 bg-white bg-opacity-90 rounded-lg shadow-xl border-b-4 border-gray-300">
            <h1 className="text-center text-gray-800 font-bold text-2xl mb-2">
              User Management Dashboard
            </h1>
            <p className="text-center text-gray-600 text-sm max-w-2xl mx-auto">
              Comprehensive user management system for monitoring, analyzing,
              and administrating system users
            </p>
          </div>

          {message && (
            <div
              className={`fixed top-5 right-5 py-3 px-4 rounded-lg shadow-xl border-l-4 z-50 transition-all duration-300 transform translate-x-0 ${
                messageType === "success"
                  ? "bg-green-100 text-green-800 border-green-500"
                  : "bg-red-100 text-red-800 border-red-500"
              }`}
            >
              <div className="flex items-center">
                <FontAwesomeIcon
                  icon={
                    messageType === "success"
                      ? faCheckCircle
                      : faExclamationCircle
                  }
                  className="mr-3"
                />
                <div>
                  <p className="font-medium">
                    {messageType === "success" ? "Success" : "Notice"}
                  </p>
                  <p className="text-sm opacity-90">{message}</p>
                </div>
                <button
                  onClick={() => setMessage("")}
                  className="ml-4 text-gray-600 hover:text-gray-800"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
            </div>
          )}

          <div className={`${containerClasses} animate-fadeIn`}>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <SummaryCard
                icon={faUsers}
                title="Total Users"
                value={summaryMetrics.total}
                bgColor="bg-white"
                textColor="text-gray-800"
              />
              <SummaryCard
                icon={faUserShield}
                title="Admins"
                value={summaryMetrics.admins}
                bgColor="bg-white"
                textColor="text-gray-800"
              />
              <SummaryCard
                icon={faUserCheck}
                title="Farmers"
                value={summaryMetrics.farmers}
                bgColor="bg-white"
                textColor="text-gray-800"
              />
              <SummaryCard
                icon={faCalendarAlt}
                title="New Users (30 days)"
                value={summaryMetrics.newUsersLast30Days}
                bgColor="bg-white"
                textColor="text-gray-800"
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            <div className="w-full lg:w-2/3">
              <div className="bg-white bg-opacity-90 p-6 rounded-lg shadow-lg border border-gray-200 mb-6">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
                  <div className="flex items-center">
                    <span className="text-gray-800 flex items-center">
                      <FontAwesomeIcon icon={faUsers} className="mr-2" />
                      <span className="font-semibold">Filtered Users:</span>
                      <span className="ml-2 px-3 py-1 bg-gray-200 text-gray-800 rounded-full">
                        {filteredSortedData.length}
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FontAwesomeIcon
                          icon={faSearch}
                          className="text-gray-400"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full text-gray-700 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                      />
                    </div>

                    <div className="relative">
                      <button
                        onClick={() => setFilterMenuVisible(!filterMenuVisible)}
                        className="py-2 bg-gray-700 px-4 rounded-lg text-white flex items-center justify-center hover:bg-gray-800 transition duration-200 w-full sm:w-auto"
                      >
                        <FontAwesomeIcon icon={faFilter} className="mr-2" />
                        Filters
                      </button>
                      {filterMenuVisible && (
  <div className="absolute right-0 mt-2 bg-white text-gray-700 shadow-lg rounded-lg p-4 z-10 border border-gray-300 w-80">
    <h4 className="font-semibold mb-3 pb-2 border-b border-gray-300">
      Advanced Filters
    </h4>

    <div className="mb-3">
      <label className="block text-sm font-medium mb-1">
        Role
      </label>
      <select
        value={filters.role}
        onChange={(e) =>
          setFilters({
            ...filters,
            role: e.target.value,
          })
        }
        className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
      >
        <option value="">All Roles</option>
        <option value="admin">Admin</option>
        <option value="farmer">Farmer</option>
        <option value="user">User</option>
      </select>
    </div>

    {/* Enhanced Date Range Section */}
    <div className="mb-4 p-3 bg-gray-50 rounded-lg border">
      <h5 className="text-sm font-medium mb-2 text-gray-700 flex items-center">
        <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
        Date Range Filter
      </h5>
      
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1 text-gray-600">
            From Date
          </label>
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) =>
              setFilters({
                ...filters,
                dateFrom: e.target.value,
              })
            }
            className="w-full px-2 py-2 text-sm bg-white border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1 text-gray-600">
            To Date
          </label>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) =>
              setFilters({
                ...filters,
                dateTo: e.target.value,
              })
            }
            className="w-full px-2 py-2 text-sm bg-white border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-500"
          />
        </div>
      </div>
      
      {/* Quick date range buttons */}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => {
            const today = new Date();
            const sevenDaysAgo = new Date(today);
            sevenDaysAgo.setDate(today.getDate() - 7);
            setFilters({
              ...filters,
              dateFrom: sevenDaysAgo.toISOString().split('T')[0],
              dateTo: today.toISOString().split('T')[0]
            });
          }}
          className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition"
        >
          Last 7 days
        </button>
        <button
          onClick={() => {
            const today = new Date();
            const thirtyDaysAgo = new Date(today);
            thirtyDaysAgo.setDate(today.getDate() - 30);
            setFilters({
              ...filters,
              dateFrom: thirtyDaysAgo.toISOString().split('T')[0],
              dateTo: today.toISOString().split('T')[0]
            });
          }}
          className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition"
        >
          Last 30 days
        </button>
        <button
          onClick={() => {
            const today = new Date();
            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            setFilters({
              ...filters,
              dateFrom: startOfMonth.toISOString().split('T')[0],
              dateTo: today.toISOString().split('T')[0]
            });
          }}
          className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition"
        >
          This month
        </button>
      </div>
      
      {/* Date range validation message */}
      {filters.dateFrom && filters.dateTo && new Date(filters.dateFrom) > new Date(filters.dateTo) && (
        <div className="mt-2 text-xs text-red-600 flex items-center">
          <FontAwesomeIcon icon={faExclamationCircle} className="mr-1" />
          From date must be before To date
        </div>
      )}
    </div>

    <div className="mb-3">
      <label className="block text-sm font-medium mb-1">
        Sort By
      </label>
      <div className="flex gap-2">
        <select
          value={filters.sortField}
          onChange={(e) =>
            setFilters({
              ...filters,
              sortField: e.target.value,
            })
          }
          className="flex-1 px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          <option value="created_at">Date Created</option>
          <option value="email">Email</option>
          <option value="phone_number">Phone</option>
          <option value="role">Role</option>
        </select>
        <button
          onClick={() =>
            setFilters({
              ...filters,
              sortDirection:
                filters.sortDirection === "asc"
                  ? "desc"
                  : "asc",
            })
          }
          className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200"
          title={
            filters.sortDirection === "asc"
              ? "Ascending"
              : "Descending"
          }
        >
          <FontAwesomeIcon
            icon={
              filters.sortDirection === "asc"
                ? faSortAmountUp
                : faSortAmountDown
            }
          />
        </button>
      </div>
    </div>

    <div className="flex justify-between mt-4">
      <button
        onClick={() => {
          setFilters({
            role: "",
            dateFrom: "",
            dateTo: "",
            sortField: "created_at",
            sortDirection: "desc",
          });
          setFilterMenuVisible(false);
        }}
        className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm"
      >
        Reset
      </button>
      <button
        onClick={() => setFilterMenuVisible(false)}
        className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-800 text-sm"
      >
        Apply
      </button>
    </div>
  </div>
)}
                    </div>

                    <div className="relative">
                      <button
                        onClick={() =>
                          setDownloadMenuVisible(!downloadMenuVisible)
                        }
                        className="py-2 bg-gray-700 px-4 rounded-lg text-white flex items-center justify-center hover:bg-gray-800 transition duration-200 w-full sm:w-auto"
                      >
                        <FontAwesomeIcon icon={faDownload} className="mr-2" />
                        Export
                      </button>
                      {downloadMenuVisible && (
                        <div className="absolute right-0 mt-2 bg-white text-gray-700 shadow-lg rounded-lg p-2 z-10 border border-gray-300 w-32">
                          {Object.keys(handleDownload).map((format) => (
                            <button
                              key={format}
                              onClick={() => {
                                handleDownload[format]();
                                setDownloadMenuVisible(false);
                              }}
                              className="block w-full px-4 py-2 text-left hover:bg-gray-100 rounded transition"
                            >
                              {format}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <Link
                      to="/admin/createUser"
                      className="py-2 bg-gray-700 px-4 rounded-lg text-white flex items-center justify-center hover:bg-gray-800 transition duration-200 w-full sm:w-auto"
                    >
                      <FontAwesomeIcon icon={faUserPlus} className="mr-2" />
                      Add User
                    </Link>
                  </div>
                </div>

                {/* Active Filters Display */}
                {(filters.role || filters.dateFrom || filters.dateTo) && (
                  <div className="flex flex-wrap gap-2 mb-4 bg-gray-100 p-3 rounded-lg border border-gray-300">
                    <span className="text-gray-600 text-sm">
                      Active Filters:
                    </span>
                    {filters.role && (
                      <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full flex items-center">
                        Role: {getRoleDisplayName(filters.role)}
                        <button
                          className="ml-1 text-gray-500 hover:text-gray-700"
                          onClick={() => setFilters({ ...filters, role: "" })}
                        >
                          ×
                        </button>
                      </span>
                    )}
                    {filters.dateFrom && (
                      <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full flex items-center">
                        From: {new Date(filters.dateFrom).toLocaleDateString()}
                        <button
                          className="ml-1 text-gray-500 hover:text-gray-700"
                          onClick={() =>
                            setFilters({ ...filters, dateFrom: "" })
                          }
                        >
                          ×
                        </button>
                      </span>
                    )}
                    {filters.dateTo && (
                      <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full flex items-center">
                        To: {new Date(filters.dateTo).toLocaleDateString()}
                        <button
                          className="ml-1 text-gray-500 hover:text-gray-700"
                          onClick={() => setFilters({ ...filters, dateTo: "" })}
                        >
                          ×
                        </button>
                      </span>
                    )}
                    <button
                      className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800 underline"
                      onClick={() =>
                        setFilters({
                          role: "",
                          dateFrom: "",
                          dateTo: "",
                          sortField: "created_at",
                          sortDirection: "desc",
                        })
                      }
                    >
                      Clear All
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto rounded-lg shadow-md border border-gray-300">
                  <table id="user-table" className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-gradient-to-r from-gray-700 to-gray-600 text-white">
                      <tr>
                        <th className="px-6 py-3 rounded-tl-lg">#</th>
                        <th className="px-6 py-3">
                          <div className="flex items-center">
                            <FontAwesomeIcon icon={faPhone} className="mr-2" />
                            Phone
                          </div>
                        </th>
                        <th className="px-6 py-3">
                          <div className="flex items-center">
                            <FontAwesomeIcon
                              icon={faEnvelope}
                              className="mr-2"
                            />
                            Email
                          </div>
                        </th>

                        <th className="px-6 py-3">
                          <div className="flex items-center">
                            <FontAwesomeIcon icon={faUsers} className="mr-2" />
                            Role
                          </div>
                        </th>
                        <th className="px-6 py-3">
                          <div className="flex items-center">
                            <FontAwesomeIcon
                              icon={faCalendarAlt}
                              className="mr-2"
                            />
                            Created Date
                          </div>
                        </th>
                        <th className="px-6 py-3 rounded-tr-lg">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentUsers.length === 0 ? (
                        <tr className="bg-white border-b border-gray-200 hover:bg-gray-50 transition-colors duration-200">
                          <td
                            colSpan="6"
                            className="text-center py-8 text-gray-500 bg-white"
                          >
                            <div className="flex flex-col items-center">
                              <FontAwesomeIcon
                                icon={faUsers}
                                className="text-4xl mb-3 text-gray-400"
                              />
                              <p>No users found matching your criteria</p>
                              {(filters.role ||
                                filters.dateFrom ||
                                filters.dateTo ||
                                searchQuery) && (
                                <button
                                  onClick={() => {
                                    setFilters({
                                      role: "",
                                      dateFrom: "",
                                      dateTo: "",
                                      sortField: "created_at",
                                      sortDirection: "desc",
                                    });
                                    setSearchQuery("");
                                  }}
                                  className="mt-2 text-gray-600 hover:underline"
                                >
                                  Clear all filters
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ) : (
                        currentUsers.map((user, index) => (
                          <tr
                            key={user.id}
                            className="bg-white border-b border-gray-200 hover:bg-gray-50 transition duration-200"
                          >
                            <td className="px-6 py-4 text-gray-700">
                              {(currentPage - 1) * usersPerPage + index + 1}
                            </td>
                            <td className="px-6 py-4 text-gray-700">
                              {user.phone_number}
                            </td>
                            <td className="px-6 py-4 text-gray-700">
                              {user.email}
                            </td>

                            <td className="px-6 py-4">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeClass(
                                  user.role
                                )} flex items-center w-fit`}
                              >
                                <FontAwesomeIcon
                                  icon={getRoleIcon(user.role)}
                                  className="mr-1"
                                />
                                {getRoleDisplayName(user.role)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-700">
                              {new Date(user.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-3">
                                <Link
                                  to={`/admin/editUser/${user.id}`}
                                  className="text-blue-600 hover:text-blue-800 transition"
                                >
                                  <FontAwesomeIcon icon={faEdit} />
                                </Link>
                                <button
                                  onClick={() => handleDelete(user.id)}
                                  className="text-red-600 hover:text-red-800 transition"
                                >
                                  <FontAwesomeIcon icon={faTrash} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Enhanced pagination component */}
                <div className="flex items-center justify-center mt-6">
                  <nav className="inline-flex rounded-md shadow-sm -space-x-px bg-white border border-gray-300">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="px-3 py-2 rounded-l-md border-r border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                      First
                    </button>
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                      className="px-3 py-2 border-r border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    {/* Page numbers */}
                    {Array.from(
                      {
                        length: Math.min(
                          5,
                          Math.ceil(filteredSortedData.length / usersPerPage)
                        ),
                      },
                      (_, i) => {
                        const pageNum = i + 1;
                        return (
                          <button
                            key={i}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-3 py-2 border-r border-gray-300 ${
                              currentPage === pageNum
                                ? "bg-gray-700 text-white"
                                : "text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      }
                    )}
                    <button
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      disabled={
                        currentPage * usersPerPage >= filteredSortedData.length
                      }
                      className="px-3 py-2 border-r border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                      Next
                    </button>
                    <button
                      onClick={() =>
                        setCurrentPage(
                          Math.ceil(filteredSortedData.length / usersPerPage)
                        )
                      }
                      disabled={
                        currentPage * usersPerPage >= filteredSortedData.length
                      }
                      className="px-3 py-2 rounded-r-md text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                      Last
                    </button>
                  </nav>
                </div>
              </div>
            </div>
            {renderCharts()}
          </div>
          {/* Add a small activity timeline section */}
          <div className="bg-white bg-opacity-90 p-6 rounded-lg shadow-lg border border-gray-200 mt-6">
            <h3 className="text-sm font-semibold mb-4 text-gray-800 flex items-center">
              <FontAwesomeIcon icon={faHistory} className="mr-2" />
              Recent User Activity
            </h3>
            <div className="space-y-3">
              {userData.slice(0, 5).map((user, index) => (
                <div
                  key={index}
                  className="flex items-center p-2 border-l-2 border-gray-400 bg-gray-50 rounded"
                >
                  <span className="w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-600 rounded-full mr-3">
                    <FontAwesomeIcon icon={getRoleIcon(user.role)} />
                  </span>
                  <div>
                    <p className="text-gray-700 text-sm">
                      {user.phone_number}
                    </p>
                    <p className="text-gray-500 text-xs">
                      Registered on{" "}
                      {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default Users;