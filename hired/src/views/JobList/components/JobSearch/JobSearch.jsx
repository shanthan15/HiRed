import React from 'react';
import { Search } from 'lucide-react';
import { FaSearch } from "react-icons/fa";


export default function JobSearch({ searchTerm, setSearchTerm, searchCategory, setSearchCategory }) {
//   return (
//     <div className="flex w-full max-w-lg">
//       {/* Search Input */}
//       <div className="relative flex-grow">
//         <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
//           <Search className="h-5 w-5 text-gray-400" />
//         </div>
//         <input
//           type="text"
//           className="w-full pl-10 pr-3 py-2 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent rounded-l-md border-r-0"
//           placeholder="Search jobs..."
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//         />
//       </div>

//       {/* Search Category Dropdown */}
//       <select
//         className="border border-gray-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 border-l-0 rounded-r-md"
//         value={searchCategory}
//         onChange={(e) => setSearchCategory(e.target.value)}
//       >
//         <option value="all">All Categories</option>
//         <option value="title">Job Title</option>
//         <option value="company">Company</option>
//         <option value="location">Location</option>
//       </select>
//     </div>
//   );

return (
    <div className="search-section">
    <div className="search-container">
      <div className="input-group">
        <input
          type="text"
          className="form-control"
          placeholder="Search jobs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="form-select"
          value={searchCategory}
          onChange={(e) => setSearchCategory(e.target.value)}
        >
          <option value="all">All</option>
          <option value="title">Job Title</option>
          <option value="company">Company</option>
          <option value="location">Location</option>
        </select>
        <div className="input-group-text">
          <FaSearch />
        </div>
      </div>
    </div>
  </div>
)
}
