import { Search, Settings, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { bikers, toggleBikerActive, deleteBiker } from "../../../api_contents/api";
import { useNavigate } from "react-router-dom";

const getErrorMessage = (err, fallback) => {
  const raw =
    err?.response?.data?.message ?? err?.data?.message ?? err?.message;
  const text = Array.isArray(raw) ? raw.join(", ") : raw;
  if (!text || text.startsWith("Request failed with status code")) {
    return fallback;
  }
  return text;
};

export default function Bikers_list({ refreshKey }) {
  const [sortType] = useState("automatic");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [bikersList, setBikersList] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const navigate = useNavigate();

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const siblingCount = 1;
  const startPage = Math.max(1, currentPage - siblingCount);
  const endPage = Math.min(totalPages, currentPage + siblingCount);
  const pages = [];
  for (let i = startPage; i <= endPage; i++) pages.push(i);

  const filteredBikers = bikersList.filter((biker) => {
    const matchesStatus =
      status === "true"
        ? biker.is_active === true
        : status === "false"
          ? biker.is_active === false
          : true;

    const fullName =
      `${biker.user?.first_name || ""} ${biker.user?.last_name || ""}`.trim();
    const matchesSearch = fullName.toLowerCase().includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const fetchBikers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bikers(currentPage, limit, search, sortType, status);
      setBikersList(res?.data?.bikers || []);
      setTotal(res?.data?.bikersCount || 0);
    } catch (err) {
      setError(getErrorMessage(err, "حدث خطأ أثناء تحميل البيانات"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchBikers, 300);
    return () => clearTimeout(timer);
  }, [currentPage, limit, search, sortType, status, refreshKey]);

  const handleEdit = (biker) => {
    navigate(`/admin/bikersetting/${biker.user_id}/BIKER`, {
      state: { biker },
    });
  };

  const handleDelete = async (biker) => {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف ${biker.user?.first_name} ${biker.user?.last_name}؟`,
    );
    if (!confirmed) return;

    try {
      await deleteBiker(biker.user_id);
      setBikersList((prev) => prev.filter((b) => b.id !== biker.id));
    } catch (err) {
      setError(getErrorMessage(err, "حدث خطأ أثناء الحذف"));
    }
  };

  const handleToggleActive = async (biker) => {
    const newStatus = !biker.is_active;
    setTogglingId(biker.id);

    setBikersList((prev) =>
      prev.map((b) => (b.id === biker.id ? { ...b, is_active: newStatus } : b)),
    );

    try {
      await toggleBikerActive(biker.user_id, newStatus);
    } catch (err) {
      setBikersList((prev) =>
        prev.map((b) =>
          b.id === biker.id ? { ...b, is_active: biker.is_active } : b,
        ),
      );
      setError(getErrorMessage(err, "حدث خطأ أثناء تحديث الحالة"));
    } finally {
      setTogglingId(null);
    }
  };

  const thClass = "py-3 px-4 text-right font-medium text-gray-600";

  return (
    <div dir="rtl" className="bg-white rounded-lg shadow-sm">
      {/* Search + Filter bar */}
      <div className="flex items-center gap-3 m-4 flex-wrap">
        <div className="relative max-w-sm flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 right-3" />
          <input
            type="text"
            placeholder="بحث عن سائق..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-300 rounded-lg pr-9 pl-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          <option value="all">الكل</option>
          <option value="true">نشط</option>
          <option value="false">غير نشط</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border-t border-gray-200">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className={thClass}>الاسم</th>
              <th className={thClass}>رقم الهاتف</th>
              <th className={thClass}>الحالة</th>
              <th className={thClass}>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-500">
                  جاري التحميل...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-red-500">
                  {error}
                </td>
              </tr>
            ) : filteredBikers.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-500">
                  لا يوجد سائقين
                </td>
              </tr>
            ) : (
              filteredBikers.map((biker) => (
                <tr
                  key={biker.id}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-800">
                    {biker.user?.first_name} {biker.user?.last_name}
                  </td>
                  <td
                    className="py-3 px-4 text-gray-600"
                    dir="ltr"
                    style={{ textAlign: "right" }}
                  >
                    {biker.user?.phone}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-medium ${
                          biker.is_active ? "text-green-700" : "text-gray-500"
                        }`}
                      >
                        {biker.is_active ? "نشط" : "غير نشط"}
                      </span>
                      <button
                        onClick={() => handleToggleActive(biker)}
                        disabled={togglingId === biker.id}
                        role="switch"
                        aria-checked={biker.is_active}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                          biker.is_active ? "bg-green-500" : "bg-gray-300"
                        } ${
                          togglingId === biker.id
                            ? "opacity-50 cursor-not-allowed"
                            : "cursor-pointer"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                            biker.is_active
                              ? "-translate-x-6"
                              : "-translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(biker)}
                        className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                        title="تعديل"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(biker)}
                        className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-2 p-4 border-t flex-wrap">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className={`px-3 py-1 rounded border ${
            currentPage === 1
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white hover:bg-gray-100"
          }`}
        >
          السابق
        </button>

        {startPage > 1 && (
          <>
            <button
              onClick={() => setCurrentPage(1)}
              className="w-9 h-9 rounded border hover:bg-gray-100"
            >
              1
            </button>
            {startPage > 2 && <span>...</span>}
          </>
        )}

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => setCurrentPage(p)}
            className={`w-9 h-9 rounded ${
              currentPage === p
                ? "bg-blue-600 text-white"
                : "border hover:bg-gray-100"
            }`}
          >
            {p}
          </button>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span>...</span>}
            <button
              onClick={() => setCurrentPage(totalPages)}
              className="w-9 h-9 rounded border hover:bg-gray-100"
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className={`px-3 py-1 rounded border ${
            currentPage === totalPages
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white hover:bg-gray-100"
          }`}
        >
          التالي
        </button>
      </div>
    </div>
  );
}