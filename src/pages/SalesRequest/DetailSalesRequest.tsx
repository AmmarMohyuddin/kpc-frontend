import { ChevronRight } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import apiService from '../../services/ApiService';
import Loader from '../../common/Loader';


interface OrderLine {
  ORDER_LINE_ID: number;
  ORDER_HEADER_ID: number;
  INVENTORY_ITEM_ID: number;
  ITEM_NUMBER: string;
  DESCRIPTION: string;
  UOM: string;
  ORDER_QUANTITY: number;
  PRICE: number;
  AMOUNT: number;
  LINE_STATUS: string;
  CREATION_DATE: string;
  CREATED_BY: string;
  LAST_UPDATE_DATE: string;
  LAST_UPDATED_BY: string;
  PAYMENT_TERM: string;
  REQUESTED_SHIP_DATE: string;
  INSTRUCTIONS: string;
}

interface SalesRequest {
  ORDER_HEADER_ID: number;
  OPPORTUNITY_ID: number | null;
  ORDER_NUMBER: string;
  ORDER_DATE: string;
  ORDER_CURRENCY: string;
  BUSINESS_UNIT: string;
  CUSTOMER_NAME: string;
  CUSTOMER_NUMBER: string;
  CUSTOMER_ACCOUNT_NAME: string | null;
  CUSTOMER_ACCOUNT_NUMBER: string;
  ACCOUNT_STATUS: string | null;
  SITE_NUMBER: string | null;
  SITE_NAME: string | null;
  SITE_ID: number;
  APPROVAL_STATUS: string;
  ORDER_STATUS: string;
  SALESPERSON: string;
  PAYMENT_TERM: string;
  CREDIT_LIMIT: number | null;
  CREATION_DATE: string;
  CREATED_BY: string;
  LAST_UPDATE_DATE: string;
  LAST_UPDATED_BY: string;
  TOTAL_AMOUNT: number;
  INTERFACED: string;
  FUSION_FLAG: string;
  CUSTOMER_PO_NUMBER: string;
  ADDRESS_LINE_1: string;
  SITE_USE_ID: number;
  CUSTOMER_CITY: string;
  CUSTOMER_BLOCK: string;
  CUSTOMER_ADDRESS: string;
  CONTACT_PERSON: string;
  CONTACT_NUMBER: number;
  FUSION_SALES_ORDER_NUM: string | null;
  ORDER_LINES: OrderLine[];
}

const DetailSalesRequest = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { order_header_id } = location.state || {};
  console.log(
    'Navigated to DetailSalesRequest with order_header_id:',
    order_header_id,
  );
  console.log('Order Header ID:', order_header_id);
  const [salesRequest, setSalesRequest] = useState<SalesRequest | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedIndexes, setExpandedIndexes] = useState<number[]>([]);

  const toggleExpand = (index: number) => {
    setExpandedIndexes((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  useEffect(() => {
    const fetchSalesRequestDetails = async () => {
      try {
        setLoading(true);
        const response = await apiService.post(
          '/api/v1/salesRequests/detail-sales-request',
          { order_header_id },
        );
        console.log(
          'Sales request details fetched successfully:',
          response.data,
        );
        if (response?.status === 200) {
          setSalesRequest(response.data);
        } else {
          setError('Failed to load sales request details');
          console.error('Failed to fetch sales request details:', response);
        }
      } catch (error) {
        setError('Error loading sales request details');
        console.error('Error fetching sales request details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (order_header_id) {
      fetchSalesRequestDetails();
    } else {
      setError('Order header ID is missing');
      setLoading(false);
    }
  }, [order_header_id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <Loader />
      </div>
    );
  }

  if (error || !salesRequest) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] gap-4">
        <div className="text-red-500 text-lg">
          {error || 'Sales request not found'}
        </div>
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-2 bg-[#C32033] text-white rounded hover:bg-[#A91B2E] transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  const excludeHeaderFields = [
    'ORDER_HEADER_ID',
    'OPPORTUNITY_ID',
    'CREATED_BY',
    'CUSTOMER_ACCOUNT_NAME',
    'LAST_UPDATED_BY',
    'INTERFACED',
    'SITE_NUMBER',
    'CREDIT_LIMIT',
    'ORDER_LINES',
    'CUSTOMER_ID',
    'SALESPERSON_ID',
    'SALESPERSON_NAME',
    'SITE_NAME',
    'FUSION_FLAG',
    'FUSION_SALES_ORDER_NUM',
    'SITE_USE_ID',
    'SITE_ID',
    "CREATION_DATE",
    "LAST_UPDATE_DATE",
    "ADDRESS_LINE_1",
    "CUSTOMER_CITY",
    "CUSTOMER_BLOCK",
    "CUSTOMER_ADDRESS",
    "CONTACT_PERSON",
    "CONTACT_NUMBER"

  ];

  const excludeLineFields = [
    'ORDER_HEADER_ID',
    'ORDER_LINE_ID',
    'INVENTORY_ITEM_ID',
    'LAST_UPDATED_BY',
    'CREATED_BY',
  ];
  const columnOrder = [
    "ITEM_NUMBER",
    "SUBCATEGORY",
    "DESCRIPTION",     // 👉 placed right after CUSTOMER_NAME
    "INSTRUCTIONS",
    "UOM",
    "ORDER_QUANTITY",
    "PRICE",
    "AMOUNT",
    "LINE_STATUS",
    "REQUESTED_SHIP_DATE",
    "LAST_UPDATED_BY",
  ];
  const addressFields = [
    "ADDRESS_LINE_1",
    "CUSTOMER_CITY",
    "CUSTOMER_BLOCK",
    "CUSTOMER_ADDRESS",
    "CONTACT_PERSON",
    "CONTACT_NUMBER"
  ];

  const wideColumns = ["DESCRIPTION", "INSTRUCTION", "SUB_CATEGORY"];


  const headerFields = Object.entries(salesRequest)
    .filter(([key]) => !excludeHeaderFields.includes(key))
    .map(([key, value]) => ({
      label: key.replace(/_/g, ' '),
      value: value ?? '-',
    }));
  // Excluded fields list
  const excludedHeaderFields = ["ORDER_CURRENCY", "CUSTOMER_NUMBER", "ACCOUNT_STATUS", "BUSINESS_UNIT"];

  // Normalize function (remove spaces/underscores, uppercase everything)
  const normalize = (str) => str.replace(/[\s_]+/g, "").toUpperCase();

  const filteredFields = headerFields.filter(
    (field) => !excludedHeaderFields.map(normalize).includes(normalize(field.label))
  );
  // Normalize function
  const normalizeAddressFields = (str) => str.replace(/[\s_]+/g, "").toUpperCase();

  // Filter only the detail fields
  const headerAddressFields = Object.entries(salesRequest)
    .filter(([key]) => addressFields.includes(key.toUpperCase()))
    .map(([key, value]) => ({
      label: key,
      value: value ?? "-"
    }));


  return (
    <div className="flex flex-col py-1 px-5 gap-6 bg-white rounded-[20px]">
      {/* Page Header */}
      <div className="animate-slideDown">
        <h1 className="text-[#161616] mt-5 mb-2 text-[24px] font-semibold">
          Sales Request {salesRequest.ORDER_NUMBER} Details
        </h1>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-md mt-0">
          <span className="text-[rgba(22,22,22,0.7)]">Sales Request</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-[rgba(22,22,22,0.7)]">Detail</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-[#161616]">
            {salesRequest.ORDER_NUMBER}
          </span>
        </div>
      </div>

      {/* Header Details */}
      <div className="rounded-[20px] border border-[rgba(0,0,0,0.16)] bg-[#F9F9F9] px-5 pt-6 pb-6 shadow-default sm:px-7.5">
        <h2 className="text-xl text-[#C32033] font-semibold mb-4">
          Order Information
        </h2>
        <div className="rounded-[10px] bg-white p-3 md:p-5 shadow-sm border border-[#00000019]">
          <div className="space-y-2">
            {Array.from({ length: Math.ceil(filteredFields.length / 2) }).map((_, rowIndex) => (
              <div key={rowIndex}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                  {filteredFields
                    .slice(rowIndex * 2, rowIndex * 2 + 2)
                    .map((field) => (
                      <div
                        key={field.label}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-2 md:py-3 space-y-1 sm:space-y-0"
                      >
                        <span className="detail-title text-sm md:text-base font-medium">
                          {field.label
                            .split("_")
                            .map(
                              (word) =>
                                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                            )
                            .join(" ")}
                          :
                        </span>
                        {field.label.toLowerCase().includes("status") ? (
                          <span className="text-[#000000B2] text-sm md:text-base font-normal inline-flex items-center px-2 md:px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 self-start sm:self-auto">
                            {field.value ?? "-"}
                          </span>
                        ) : (
                          <span className="text-[#000000B2] text-sm md:text-base font-normal break-words">
                            {field.value ?? "-"}
                          </span>
                        )}
                      </div>
                    ))}
                </div>
                {rowIndex < Math.ceil(filteredFields.length / 2) - 1 && (
                  <hr className="border-[#00000019] mt-2" />
                )}
              </div>
            ))}



          </div>

        </div>
        {/* SEPARATE CARD FOR SPECIFIC ADDRESS FIELDS */}
        <h2 className="text-xl text-[#C32033] font-semibold  mt-3">
          Order Address
        </h2>
        {headerAddressFields.length > 0 && (
          <div className="mt-3 p-4 rounded-[20px] border border-[rgba(0,0,0,0.16)] bg-white shadow-default">
            {Array.from({ length: Math.ceil(headerAddressFields.length / 2) }).map((_, rowIndex) => (
              <div key={rowIndex}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                  {headerAddressFields
                    .slice(rowIndex * 2, rowIndex * 2 + 2)
                    .map((field) => (
                      <div
                        key={field.label}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-2 md:py-3 space-y-1 sm:space-y-0"
                      >
                        <span className="detail-title text-sm md:text-base font-medium">
                          {field.label
                            .split("_")
                            .map(
                              (word) =>
                                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                            )
                            .join(" ")}
                          :
                        </span>
                        {field.label.toLowerCase().includes("status") ? (
                          <span className="text-[#000000B2] text-sm md:text-base font-normal inline-flex items-center px-2 md:px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 self-start sm:self-auto">
                            {field.value ?? "-"}
                          </span>
                        ) : (
                          <span className="text-[#000000B2] text-sm md:text-base font-normal break-words">
                            {field.value ?? "-"}
                          </span>
                        )}
                      </div>
                    ))}
                </div>
                {rowIndex < Math.ceil(headerAddressFields.length / 2) - 1 && (
                  <hr className="border-[#00000019] mt-2" />
                )}
              </div>
            ))}
          </div>
        )}



        {/* <ShowMoreList fields={headerFields} initialCount={5} /> */}

      </div>



      {/* </div> */}

      {/* Line Items */}

      {/* <div className="rounded-[20px] border border-[rgba(0,0,0,0.16)] bg-[#F9F9F9] px-5 pt-6 pb-6 shadow-default sm:px-7.5">
        <h2 className="text-xl text-[#C32033] font-semibold mb-4">
          Order Lines
        </h2>

        {salesRequest.ORDER_LINES.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {salesRequest.ORDER_LINES.map((line, index) => (
              <div
                key={line.ORDER_LINE_ID}
                className="p-4 border rounded-[20px] border border-[rgba(0,0,0,0.16)] bg-white px-5 pt-6 pb-6 shadow-default sm:px-7.5"
              >
                <h3 className="font-semibold mb-4 text-center">
                  Line {index + 1} - {line.ITEM_NUMBER}
                </h3>
                <hr className="custom-divider my-2" />

                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(line)
                    .filter(([key]) => !excludeLineFields.includes(key))
                    .map(([key, value]) => (
                      <TitleValueRow
                        key={key}
                        title={key
                          .replace(/_/g, " ")
                          .toLowerCase()
                          .replace(/\b\w/g, (c) => c.toUpperCase())}
                        value={String(value ?? "-")}
                      />
                    ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No order lines available</p>
        )}
      </div> */}

      <div className="rounded-[20px] border border-[rgba(0,0,0,0.16)] bg-[#F9F9F9] px-2 pt-6 pb-6 shadow-default">
        <h2 className="text-xl text-center text-[#C32033] font-semibold mb-4">
          Order Lines
        </h2>


        {salesRequest.ORDER_LINES.length > 0 ? (
          <div className="overflow-x-auto mt-5">
            <table className="lead-table">
              <thead>
                <tr className="bg-[#C32033] shadow-lg text-white">
                  <th className="px-6 py-4 text-left">No.</th>
                  {columnOrder
                    .filter((key) => !excludeLineFields.includes(key))
                    .map((key) => (
                      <th
                        key={key}
                        className={`px-6 py-4 text-left ${wideColumns.includes(key) ? "min-w-[300px] max-w-[400px]" : ""
                          }`}
                      >
                        {key
                          .replace(/_/g, " ")
                          .toLowerCase()
                          .replace(/\b\w/g, (c) => c.toUpperCase())}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {salesRequest.ORDER_LINES.map((line, index) => (
                  <tr
                    key={line.ORDER_LINE_ID || index}
                    className={`${index % 2 === 0 ? "bg-white" : "bg-[#F5F5F5]"
                      } hover:bg-[#FFD7D7] shadow-lg border-b-2 text-[#1e1e1e] border-b-[#eeeaea] transition-colors`}
                  >
                    <td className="px-6 py-4">{index + 1}</td>

                    {columnOrder
                      .filter((key) => !excludeLineFields.includes(key))
                      .map((key) => (
                        <td
                          key={key}
                          className={`px-6 py-4 ${wideColumns.includes(key)
                            ? "whitespace-normal break-words"
                            : "whitespace-nowrap"
                            }`}
                        >
                          {/* Format specific fields */}
                          {key.includes("DATE") && line[key]
                            ? new Date(line[key]).toLocaleDateString("en-GB")
                            : key.includes("PRICE") ||
                              key.includes("AMOUNT") ||
                              key.includes("QTY")
                              ? Number(line[key] || 0).toFixed(2)
                              : String(line[key] ?? "-")}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No order lines available</p>
        )}


        {/* {salesRequest.ORDER_LINES.length > 0 ? (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-[rgba(0,0,0,0.16)] rounded-[20px] overflow-hidden">
        <thead className="bg-[#F1F1F1]">
          <tr>
            <th className="px-4 py-2 border text-left">#</th>
            <th className="px-4 py-2 border text-left">Item Number</th>
            {Object.keys(salesRequest.ORDER_LINES[0])
              .filter((key) => !excludeLineFields.includes(key))
              .map((key) => (
                <th key={key} className="px-4 py-2 border text-left">
                  {key
                    .replace(/_/g, " ")
                    .toLowerCase()
                    .replace(/\b\w/g, (c) => c.toUpperCase())}
                </th>
              ))}
          </tr>
        </thead>
        <tbody>
          {salesRequest.ORDER_LINES.map((line, index) => (
            <tr key={line.ORDER_LINE_ID} className="hover:bg-gray-50">
              <td className="px-4 py-2 border">{index + 1}</td>
              <td className="px-4 py-2 border">{line.ITEM_NUMBER}</td>
              {Object.entries(line)
                .filter(([key]) => !excludeLineFields.includes(key))
                .map(([key, value]) => (
                  <td key={key} className="px-4 py-2 border">
                    {String(value ?? "-")}
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>No order lines available</p>
  )} */}
      </div>


      {/* Back Button */}
      <div className="flex gap-4 pt-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-12 py-3 rounded-lg border border-[#C32033] text-[#C32033] font-medium hover:bg-[#C32033] hover:text-white transition-colors duration-300"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default DetailSalesRequest;
