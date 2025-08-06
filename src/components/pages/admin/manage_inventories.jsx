/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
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
  faTable,
  faChartPie,
  faFileUpload,
  faFilter,
  faCalendarAlt,
  faColumns,
  faDatabase,
  faHistory,
  faFileExcel,
  faFileCsv,
  faEye,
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
import img from "../../../assets/pictures/Sorghum-1.jpg"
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
        <div className="p-4 text-gray-800 bg-white rounded-lg shadow-lg border">
          <h3 className="font-semibold">Something went wrong</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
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
    className={`bg-white/90 backdrop-blur-sm rounded-lg shadow-xl p-5 border-l-4 border-gray-600 flex items-center justify-between transition-all duration-300 hover:translate-y-[-3px] hover:bg-white/95`}
  >
    <div>
      <p className="text-gray-600 text-xs uppercase tracking-wider mb-1">
        {title}
      </p>
      <p className={`text-2xl font-mono font-bold text-gray-800`}>{value}</p>
    </div>
    <div className={`text-gray-600 bg-gray-100 p-4 rounded-full`}>
      <FontAwesomeIcon icon={icon} size="lg" />
    </div>
  </div>
);

function Datasets() {
  const [datasetsData, setDatasetsData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [datasetsPerPage, setDatasetsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredData, setFilteredData] = useState("");
  const [loading, setLoading] = useState(true);
  const [previewData, setPreviewData] = useState(null);
  const [selectedDataset, setSelectedDataset] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [filters, setFilters] = useState({
    sizeMin: "",
    sizeMax: "",
    dateFrom: "",
    dateTo: "",
    sortField: "last_modified",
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
      const res = await axios.get("http://127.0.0.1:8000/dataset/datasets/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDatasetsData(Array.isArray(res.data.datasets) ? res.data.datasets : []);
    } catch (err) {
      console.error("Error fetching datasets:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (datasetName) => {
    if (!window.confirm(`Do you want to delete the dataset "${datasetName}"?`)) return;
    try {
      // Note: This API endpoint isn't provided in the code sample, so this is just a placeholder
      await axios.delete(`http://127.0.0.1:8000/dataset/datasets/${datasetName}/delete/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      await handleFetch();
      setMessage("Dataset deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      setMessage(err.response?.data.message || "An error occurred");
      setMessageType("error");
    }
  };

  const handleUploadFile = async (event, datasetName) => {
    event.preventDefault();
    const fileInput = event.target.querySelector('input[type="file"]');
    if (!fileInput.files.length) {
      setMessage("No file selected");
      setMessageType("error");
      return;
    }

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    try {
      await axios.post(`http://127.0.0.1:8000/dataset/datasets/${datasetName}/update/`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
      });
      
      setMessage("Dataset updated successfully");
      setMessageType("success");
      handleFetch();
      setSelectedDataset(null);
    } catch (err) {
      setMessage(err.response?.data.error || "Failed to update dataset");
      setMessageType("error");
    }
  };

  const handlePreview = async (datasetName) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/dataset/datasets/${datasetName}/preview/`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { rows: 5 }
      });
      
      setPreviewData(res.data);
      setSelectedDataset(datasetName);
    } catch (err) {
      setMessage("Failed to load dataset preview");
      setMessageType("error");
    }
  };

  const handleDownload = {
  PDF: () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm"
    });

    // Add logo to PDF
    const logoWidth = 30;
    const logoHeight = 30;
    const pageWidth = doc.internal.pageSize.getWidth();
    
    doc.addImage(Logo, 'JPEG', 15, 10, logoWidth, logoHeight);
    
    // Header with logo and title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 40, 40);
    doc.text("Dataset Management Report", pageWidth / 2, 25, { align: "center" });
    
    // Report metadata
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const currentDate = new Date().toLocaleDateString();
    doc.text(`Report generated on: ${currentDate}`, pageWidth - 15, 20, { align: "right" });
    
    // Add decorative line
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(15, 35, pageWidth - 15, 35);
    
    // Summary section
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text("Summary Statistics", 15, 45);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    
    // Summary cards
    const summaryCards = [
      { title: "Total Datasets", value: filteredSortedData.length },
      { title: "Total Size", value: `${summaryMetrics.totalSizeMB} MB` },
      { title: "Avg Columns", value: summaryMetrics.avgColumns },
      { title: "Recent Datasets", value: summaryMetrics.recentDatasets }
    ];
    
    // Draw summary cards
    summaryCards.forEach((card, i) => {
      const x = 15 + (i * 45);
      if (x < pageWidth - 45) {
        // Card background
        doc.setFillColor(245, 245, 245);
        doc.roundedRect(x, 50, 40, 20, 2, 2, 'F');
        
        // Card border
        doc.setDrawColor(220, 220, 220);
        doc.roundedRect(x, 50, 40, 20, 2, 2, 'S');
        
        // Card content
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(card.title, x + 20, 55, { align: "center" });
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(40, 40, 40);
        doc.text(card.value.toString(), x + 20, 62, { align: "center" });
      }
    });
    
    // Main table
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text("Dataset Details", 15, 80);
    
    const tableColumn = [
      "No.", 
      "Dataset Name", 
      "Columns", 
      "Size", 
      "Last Modified",
      "Status"
    ];
    
    const tableRows = filteredSortedData.map((dataset, index) => [
      (index + 1).toString(),
      dataset.name.length > 20 ? dataset.name.substring(0, 20) + "..." : dataset.name,
      dataset.columns.length.toString(),
      dataset.size_human,
      new Date(dataset.last_modified * 1000).toLocaleDateString(),
      "Active"
    ]);
    
    doc.autoTable({
      startY: 85,
      head: [tableColumn],
      body: tableRows,
      theme: "grid",
      headStyles: {
        fillColor: [55, 65, 81], // gray-700
        textColor: [255, 255, 255],
        fontSize: 9,
        cellPadding: 3,
      },
      bodyStyles: {
        textColor: [40, 40, 40],
        fontSize: 8,
        cellPadding: 2,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252] // gray-50
      },
      margin: { left: 15, right: 15 },
      styles: {
        overflow: "linebreak",
        cellWidth: "wrap",
      },
      columnStyles: {
        0: { cellWidth: 10 },
        1: { cellWidth: 40 },
        2: { cellWidth: 20 },
        3: { cellWidth: 20 },
        4: { cellWidth: 25 },
        5: { cellWidth: 20 }
      }
    });
    
    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - 15,
        doc.internal.pageSize.getHeight() - 10,
        { align: "right" }
      );
      // Add small logo to footer
      doc.addImage(Logo, 'JPEG', 15, doc.internal.pageSize.getHeight() - 15, 15, 15);
    }
    
    doc.save("dataset_report.pdf");
  },
  
  Excel: () => {
    // Create workbook
    const workbook = XLSX.utils.book_new();
    
    // Add logo to Excel by creating a worksheet with the logo
    const wsLogo = XLSX.utils.aoa_to_sheet([
      [""],
      ["", "Dataset Management Report"],
      ["", `Generated on: ${new Date().toLocaleDateString()}`],
      [""]
    ]);
    
    // Merge cells for logo and title
    if (!wsLogo["!merges"]) wsLogo["!merges"] = [];
    wsLogo["!merges"].push({ s: { r: 1, c: 1 }, e: { r: 1, c: 5 } });
    wsLogo["!merges"].push({ s: { r: 2, c: 1 }, e: { r: 2, c: 5 } });
    
    // Add logo worksheet
    XLSX.utils.book_append_sheet(workbook, wsLogo, "Report Info");
    
    // Format data for Excel
    const excelData = [
      ["No.", "Dataset Name", "Columns", "Size", "Last Modified", "Status"],
      ...filteredSortedData.map((dataset, index) => [
        index + 1,
        dataset.name,
        dataset.columns.length,
        dataset.size_human,
        new Date(dataset.last_modified * 1000).toLocaleDateString(),
        "Active"
      ])
    ];
    
    const wsData = XLSX.utils.aoa_to_sheet(excelData);
    
    // Add data worksheet
    XLSX.utils.book_append_sheet(workbook, wsData, "Datasets");
    
    // Generate Excel file
    XLSX.writeFile(workbook, "dataset_report.xlsx", {
      bookType: "xlsx",
      compression: true
    });
  },
  
  CSV: () => {
    // Format data for CSV with header
    const csvData = [
      ["No.", "Dataset Name", "Columns", "Size", "Last Modified", "Status"],
      ...filteredSortedData.map((dataset, index) => [
        index + 1,
        `"${dataset.name.replace(/"/g, '""')}"`,
        dataset.columns.length,
        dataset.size_human,
        new Date(dataset.last_modified * 1000).toLocaleDateString(),
        "Active"
      ])
    ];
    
    // Convert to CSV string
    const csvContent = csvData.map(row => row.join(",")).join("\n");
    
    // Create download link
    const link = document.createElement("a");
    link.setAttribute(
      "href",
      `data:text/csv;charset=utf-8,\ufeff${encodeURIComponent(csvContent)}`
    );
    link.setAttribute("download", "dataset_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

  // Filter and sort data
  const filteredSortedData = useMemo(() => {
    return datasetsData
      .filter((dataset) => {
        const matchesSearch = [
          dataset.name,
          ...dataset.columns,
          dataset.size_human,
        ].some((field) =>
          String(field).toLowerCase().includes(searchQuery.toLowerCase())
        );

        // Additional filters for dataset size (convert MB to bytes for comparison)
        const sizeBytes = dataset.size_bytes;
        const matchesSizeMin = !filters.sizeMin || sizeBytes >= parseFloat(filters.sizeMin) * 1024 * 1024;
        const matchesSizeMax = !filters.sizeMax || sizeBytes <= parseFloat(filters.sizeMax) * 1024 * 1024;

        // Date filters
        const modifiedDate = new Date(dataset.last_modified * 1000);
        const matchesDateFrom = !filters.dateFrom || modifiedDate >= new Date(filters.dateFrom);
        const matchesDateTo = !filters.dateTo || modifiedDate <= new Date(filters.dateTo);

        return matchesSearch && matchesSizeMin && matchesSizeMax && matchesDateFrom && matchesDateTo;
      })
      .sort((a, b) => {
        // Convert last_modified to Date objects if that's the sort field
        if (filters.sortField === 'last_modified') {
          const dateA = new Date(a[filters.sortField] * 1000);
          const dateB = new Date(b[filters.sortField] * 1000);
          
          if (filters.sortDirection === "asc") {
            return dateA - dateB;
          } else {
            return dateB - dateA;
          }
        }
        
        // For size_bytes
        if (filters.sortField === 'size_bytes') {
          if (filters.sortDirection === "asc") {
            return a[filters.sortField] - b[filters.sortField];
          } else {
            return b[filters.sortField] - a[filters.sortField];
          }
        }
        
        // For other fields (string comparison)
        const fieldA = a[filters.sortField];
        const fieldB = b[filters.sortField];

        if (filters.sortDirection === "asc") {
          return fieldA < fieldB ? -1 : fieldA > fieldB ? 1 : 0;
        } else {
          return fieldA > fieldB ? -1 : fieldA < fieldB ? 1 : 0;
        }
      });
  }, [datasetsData, searchQuery, filters]);

  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    const totalSize = datasetsData.reduce((total, dataset) => total + dataset.size_bytes, 0);
    const sizeInMB = totalSize / (1024 * 1024);
    
    // Calculate the datasets with the most columns
    const maxColumns = datasetsData.length > 0 
      ? Math.max(...datasetsData.map(dataset => dataset.columns.length))
      : 0;
    
    // Calculate the average number of columns across all datasets
    const avgColumns = datasetsData.length > 0
      ? datasetsData.reduce((total, dataset) => total + dataset.columns.length, 0) / datasetsData.length
      : 0;
    
    // Find datasets added/modified in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentDatasets = datasetsData.filter(dataset => 
      new Date(dataset.last_modified * 1000) >= thirtyDaysAgo
    ).length;
    
    return {
      total: datasetsData.length,
      totalSizeMB: sizeInMB.toFixed(2),
      maxColumns,
      avgColumns: Math.round(avgColumns),
      recentDatasets
    };
  }, [datasetsData]);

  const renderCharts = () => {
    if (!datasetsData.length) return null;

    // Prepare data for the dataset size chart
    const sizeData = datasetsData
      .sort((a, b) => b.size_bytes - a.size_bytes)
      .slice(0, 5)
      .map(dataset => ({
        name: dataset.name.length > 15 ? dataset.name.substring(0, 15) + '...' : dataset.name,
        size: parseFloat((dataset.size_bytes / (1024 * 1024)).toFixed(2))
      }));

    // Prepare data for the columns distribution chart
    const columnDistribution = {};
    datasetsData.forEach(dataset => {
      const columnCount = dataset.columns.length;
      const bracket = Math.floor(columnCount / 5) * 5; // Group in brackets of 5
      const bracketLabel = `${bracket}-${bracket + 4}`;
      columnDistribution[bracketLabel] = (columnDistribution[bracketLabel] || 0) + 1;
    });

    const columnData = Object.entries(columnDistribution).map(([range, count]) => ({
      name: range,
      value: count
    }));

    return (
      <div className="w-full lg:w-1/3 space-y-6">
        <ErrorBoundary>
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-gray-200 h-72">
            <h3 className="text-sm font-semibold mb-4 text-gray-700 flex items-center">
              <FontAwesomeIcon icon={faDatabase} className="mr-2" />
              Top 5 Datasets by Size (MB)
            </h3>
            <ResponsiveContainer>
              <LineChart data={sizeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 11, fill: "#4B5563" }}
                  stroke="#6B7280"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#4B5563" }}
                  stroke="#6B7280"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E7EB",
                    borderRadius: "0.5rem",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                    color: "#1F2937"
                  }}
                  formatter={(value) => [`${value} MB`, "Size"]}
                />
                <Line 
                  type="monotone" 
                  dataKey="size" 
                  stroke="#4B5563" 
                  strokeWidth={2}
                  name="Size (MB)"
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ErrorBoundary>

        <ErrorBoundary>
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-gray-200 h-72">
            <h3 className="text-sm font-semibold mb-4 text-gray-700 flex items-center">
              <FontAwesomeIcon icon={faColumns} className="mr-2" />
              Column Count Distribution
            </h3>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={columnData}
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
                  {columnData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E7EB",
                    color: "#1F2937",
                  }}
                  formatter={(value, name, props) => [`${value} datasets`, `${props.payload.name} columns`]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ color: "#374151" }}
                  formatter={(value) => `${value} columns`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ErrorBoundary>
      </div>
    );
  };

  const currentDatasets = filteredSortedData.slice(
    (currentPage - 1) * datasetsPerPage,
    currentPage * datasetsPerPage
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
          <div key={i} className="bg-white/80 rounded-lg shadow-lg p-5 h-24" />
        ))}
      </div>
      <div className="bg-white/80 p-6 rounded-lg shadow-lg mb-6">
        <div className="h-8 bg-gray-300 rounded mb-6 w-3/4" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-300 rounded" />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <ErrorBoundary>
      <div 
        className="p-6 min-h-screen bg-cover bg-center bg-fixed relative"
        style={{
          backgroundImage: `url(${img})`,
        }}
      >
        {/* Background overlay */}
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]"></div>
        
        <div className="max-w-7xl mx-auto space-y-6 relative z-10">
          <div className="mb-6 p-6 bg-white/90 backdrop-blur-sm rounded-lg shadow-xl border-b-4 border-gray-600">
            <h1 className="text-center text-gray-800 font-bold text-2xl mb-2">
              Dataset Management Dashboard
            </h1>
            <p className="text-center text-gray-600 text-sm max-w-2xl mx-auto">
              Comprehensive dataset management system for browsing, previewing, and managing CSV datasets
            </p>
          </div>

          {message && (
            <div
              className={`fixed top-5 right-5 py-3 px-4 rounded-lg shadow-xl border-l-4 z-50 transition-all duration-300 transform translate-x-0 ${
                messageType === "success"
                  ? "bg-green-50 text-green-800 border-green-400"
                  : "bg-amber-50 text-amber-800 border-amber-400"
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
                  className="ml-4 text-gray-500 hover:text-gray-800"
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
                icon={faTable}
                title="Total Datasets"
                value={summaryMetrics.total}
                bgColor="bg-white/90"
                textColor="text-gray-800"
              />
              <SummaryCard
                icon={faDatabase}
                title="Total Size"
                value={`${summaryMetrics.totalSizeMB} MB`}
                bgColor="bg-white/90"
                textColor="text-gray-800"
              />
              <SummaryCard
                icon={faColumns}
                title="Avg. Columns"
                value={summaryMetrics.avgColumns}
                bgColor="bg-white/90"
                textColor="text-gray-800"
              />
              <SummaryCard
                icon={faCalendarAlt}
                title="New Datasets (30 days)"
                value={summaryMetrics.recentDatasets}
                bgColor="bg-white/90"
                textColor="text-gray-800"
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            <div className="w-full lg:w-2/3">
              <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-gray-200 mb-6">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
                  <div className="flex items-center">
                    <span className="text-gray-700 flex items-center">
                      <FontAwesomeIcon icon={faTable} className="mr-2" />
                      <span className="font-semibold">Filtered Datasets:</span>
                      <span className="ml-2 px-3 py-1 bg-gray-600 text-white rounded-full">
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
                        placeholder="Search datasets..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                      />
                    </div>

                    <div className="relative">
                      <button
                        onClick={() => setFilterMenuVisible(!filterMenuVisible)}
                        className="py-2 bg-gray-600 px-4 rounded-lg text-white flex items-center justify-center hover:bg-gray-700 transition duration-200 w-full sm:w-auto"
                      >
                        <FontAwesomeIcon icon={faFilter} className="mr-2" />
                        Filters
                      </button>
                      {filterMenuVisible && (
                        <div className="absolute right-0 mt-2 bg-white text-gray-800 shadow-lg rounded-lg p-4 z-10 border border-gray-300 w-64">
                          <h4 className="font-semibold mb-3 pb-2 border-b border-gray-300">
                            Advanced Filters
                          </h4>

                          <div className="mb-3">
                            <label className="block text-sm font-medium mb-1">
                              Size (Min MB)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={filters.sizeMin}
                              onChange={(e) =>
                                setFilters({
                                  ...filters,
                                  sizeMin: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                            />
                          </div>

                          <div className="mb-3">
                            <label className="block text-sm font-medium mb-1">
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
                              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                            />
                          </div>

                          <div className="mb-3">
                            <label className="block text-sm font-medium mb-1">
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
                              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                            />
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
                                className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                              >
                                <option value="last_modified">Last Modified</option>
                                <option value="name">Name</option>
                                <option value="size_bytes">Size</option>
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
                                  sizeMin: "",
                                  sizeMax: "",
                                  dateFrom: "",
                                  dateTo: "",
                                  sortField: "last_modified",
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
                              className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                            >
                              Apply
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="relative">
                      <button
                        onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
                        className="py-2 bg-gray-600 px-4 rounded-lg text-white flex items-center justify-center hover:bg-gray-700 transition duration-200 w-full sm:w-auto"
                      >
                        <FontAwesomeIcon icon={faDownload} className="mr-2" />
                        Export
                      </button>
                      {downloadMenuVisible && (
                        <div className="absolute right-0 mt-2 bg-white text-gray-800 shadow-lg rounded-lg p-4 z-10 border border-gray-300 w-48">
                          <h4 className="font-semibold mb-3 pb-2 border-b border-gray-300">
                            Export Options
                          </h4>
                          <ul className="space-y-2">
                            <li>
                              <button
                                onClick={() => {
                                  handleDownload.PDF();
                                  setDownloadMenuVisible(false);
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md transition duration-200 flex items-center"
                              >
                                <FontAwesomeIcon
                                  icon={faDownload}
                                  className="mr-2 text-red-500"
                                />
                                PDF
                              </button>
                            </li>
                            <li>
                              <button
                                onClick={() => {
                                  handleDownload.Excel();
                                  setDownloadMenuVisible(false);
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md transition duration-200 flex items-center"
                              >
                                <FontAwesomeIcon
                                  icon={faFileExcel}
                                  className="mr-2 text-green-600"
                                />
                                Excel
                              </button>
                            </li>
                            <li>
                              <button
                                onClick={() => {
                                  handleDownload.CSV();
                                  setDownloadMenuVisible(false);
                                }}
                                className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md transition duration-200 flex items-center"
                              >
                                <FontAwesomeIcon
                                  icon={faFileCsv}
                                  className="mr-2 text-blue-500"
                                />
                                CSV
                              </button>
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {loading ? (
                  <SkeletonLoader />
                ) : (
                  <>
                    {filteredSortedData.length === 0 ? (
                      <div className="text-center py-12 bg-white/80 rounded-lg border border-gray-300">
                        <div className="text-gray-400 mb-2">
                          <FontAwesomeIcon icon={faDatabase} size="3x" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-700 mb-2">No datasets found</h3>
                        <p className="text-gray-500">Try adjusting your search criteria</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-gray-100 text-left">
                              <th className="p-4 font-semibold text-gray-700 border-b border-gray-300">Dataset Name</th>
                              <th className="p-4 font-semibold text-gray-700 border-b border-gray-300">Columns</th>
                              <th className="p-4 font-semibold text-gray-700 border-b border-gray-300">Size</th>
                              <th className="p-4 font-semibold text-gray-700 border-b border-gray-300">Last Modified</th>
                              <th className="p-4 font-semibold text-gray-700 border-b border-gray-300">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentDatasets.map((dataset, index) => (
                              <tr 
                                key={index}
                                className="border-b border-gray-300 hover:bg-gray-50 transition-all duration-150"
                              >
                                <td className="p-4 font-mono text-gray-800">{dataset.name}</td>
                                <td className="p-4 text-gray-700">
                                  <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs">
                                    {dataset.columns.length} columns
                                  </span>
                                  <div className="mt-1 text-xs text-gray-500 truncate max-w-xs">
                                    {dataset.columns.slice(0, 3).join(", ")}
                                    {dataset.columns.length > 3 && "..."}
                                  </div>
                                </td>
                                <td className="p-4 text-gray-700 font-mono">{dataset.size_human}</td>
                                <td className="p-4 text-gray-700">
                                  {new Date(dataset.last_modified * 1000).toLocaleString()}
                                </td>
                                <td className="p-4">
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => handlePreview(dataset.name)}
                                      className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded transition duration-150"
                                      title="Preview Dataset"
                                    >
                                      <FontAwesomeIcon icon={faEye} />
                                    </button>
                                    <button
                                      onClick={() => setSelectedDataset(dataset.name)}
                                      className="bg-amber-600 hover:bg-amber-700 text-white p-2 rounded transition duration-150"
                                      title="Upload New Version"
                                    >
                                      <FontAwesomeIcon icon={faFileUpload} />
                                    </button>
                                    <button
                                      onClick={() => handleDelete(dataset.name)}
                                      className="bg-red-600 hover:bg-red-700 text-white p-2 rounded transition duration-150"
                                      title="Delete Dataset"
                                    >
                                      <FontAwesomeIcon icon={faTrash} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}

                {/* Pagination Controls */}
                {filteredSortedData.length > 0 && (
                  <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-gray-600">
                      Showing {(currentPage - 1) * datasetsPerPage + 1} to{" "}
                      {Math.min(currentPage * datasetsPerPage, filteredSortedData.length)}{" "}
                      of {filteredSortedData.length} datasets
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={datasetsPerPage}
                        onChange={(e) => {
                          setDatasetsPerPage(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                        className="bg-white border border-gray-300 text-gray-700 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        <option value="5">5 per page</option>
                        <option value="10">10 per page</option>
                        <option value="25">25 per page</option>
                        <option value="50">50 per page</option>
                      </select>
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className={`px-3 py-1 rounded ${
                          currentPage === 1
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                        }`}
                      >
                        Previous
                      </button>
                      {Array.from(
                        { length: Math.ceil(filteredSortedData.length / datasetsPerPage) },
                        (_, i) => {
                          // Show limited page numbers with ellipsis
                          if (
                            i === 0 ||
                            i === Math.ceil(filteredSortedData.length / datasetsPerPage) - 1 ||
                            (i >= currentPage - 2 && i <= currentPage + 0)
                          ) {
                            return (
                              <button
                                key={i}
                                onClick={() => setCurrentPage(i + 1)}
                                className={`w-8 h-8 flex items-center justify-center rounded ${
                                  currentPage === i + 1
                                    ? "bg-gray-600 text-white"
                                    : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                                }`}
                              >
                                {i + 1}
                              </button>
                            );
                          }
                          if (
                            i === currentPage - 3 ||
                            i === currentPage + 1
                          ) {
                            return (
                              <span
                                key={i}
                                className="w-8 h-8 flex items-center justify-center text-gray-500"
                              >
                                ...
                              </span>
                            );
                          }
                          return null;
                        }
                      )}
                      <button
                        onClick={() =>
                          setCurrentPage(
                            Math.min(
                              Math.ceil(filteredSortedData.length / datasetsPerPage),
                              currentPage + 1
                            )
                          )
                        }
                        disabled={
                          currentPage ===
                          Math.ceil(filteredSortedData.length / datasetsPerPage)
                        }
                        className={`px-3 py-1 rounded ${
                          currentPage ===
                          Math.ceil(filteredSortedData.length / datasetsPerPage)
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                        }`}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Charts Section */}
            {renderCharts()}
          </div>

          {/* Preview Modal */}
          {previewData && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden border border-gray-300">
                <div className="flex justify-between items-center border-b border-gray-300 p-4">
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                    <FontAwesomeIcon icon={faTable} className="mr-2" />
                    {selectedDataset}
                  </h3>
                  <button
                    onClick={() => {
                      setPreviewData(null);
                      setSelectedDataset(null);
                    }}
                    className="text-gray-400 hover:text-gray-800"
                  >
                    <FontAwesomeIcon icon={faTimes} size="lg" />
                  </button>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-xs uppercase text-gray-600 mb-1">Total Rows</p>
                      <p className="text-2xl font-mono text-gray-800">{previewData.total_rows}</p>
                    </div>
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-xs uppercase text-gray-600 mb-1">Total Columns</p>
                      <p className="text-2xl font-mono text-gray-800">{previewData.columns.length}</p>
                    </div>
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <p className="text-xs uppercase text-gray-600 mb-1">Preview Rows</p>
                      <p className="text-2xl font-mono text-gray-800">{previewData.preview.length}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <FontAwesomeIcon icon={faColumns} className="mr-2" />
                      Column Names
                    </h4>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {previewData.columns.map((column, index) => (
                        <span
                          key={index}
                          className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm"
                        >
                          {column}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <FontAwesomeIcon icon={faTable} className="mr-2" />
                      Data Preview
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-gray-100">
                            {previewData.columns.map((column, index) => (
                              <th
                                key={index}
                                className="p-3 text-left font-semibold text-gray-700 border-b border-gray-300"
                              >
                                {column}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.preview.map((row, rowIndex) => (
                            <tr
                              key={rowIndex}
                              className="border-b border-gray-300 hover:bg-gray-50"
                            >
                              {previewData.columns.map((column, colIndex) => (
                                <td
                                  key={colIndex}
                                  className="p-3 font-mono text-sm text-gray-800"
                                >
                                  {row[column] !== null && row[column] !== undefined
                                    ? String(row[column])
                                    : <span className="text-gray-400">null</span>}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* File Upload Modal */}
          {selectedDataset && !previewData && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden border border-gray-300">
                <div className="flex justify-between items-center border-b border-gray-300 p-4">
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                    <FontAwesomeIcon icon={faFileUpload} className="mr-2" />
                    Update Dataset
                  </h3>
                  <button
                    onClick={() => setSelectedDataset(null)}
                    className="text-gray-400 hover:text-gray-800"
                  >
                    <FontAwesomeIcon icon={faTimes} size="lg" />
                  </button>
                </div>
                
                <div className="p-6">
                  <form onSubmit={(e) => handleUploadFile(e, selectedDataset)}>
                    <div className="mb-6">
                      <p className="text-gray-700 mb-2">
                        You are about to update <span className="font-semibold text-gray-800">{selectedDataset}</span>
                      </p>
                      <p className="text-gray-600 text-sm mb-4">
                        The new file must have the exact same column structure as the existing dataset.
                      </p>
                      
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <FontAwesomeIcon icon={faFileUpload} className="text-gray-400 text-3xl mb-3" />
                        <p className="mb-2 text-gray-600">Choose a CSV file to upload</p>
                        <input
                          type="file"
                          accept=".csv"
                          className="block w-full text-sm text-gray-600
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-md file:border-0
                            file:text-sm file:font-semibold
                            file:bg-gray-600 file:text-white
                            hover:file:bg-gray-700"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={() => setSelectedDataset(null)}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center"
                      >
                        <FontAwesomeIcon icon={faFileUpload} className="mr-2" />
                        Upload
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default Datasets;