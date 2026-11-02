import React from 'react';
import { WorkOrderData } from '../types';
import { CompanyLogo } from './CompanyLogo';

interface HeaderTableProps {
  workOrder: WorkOrderData;
  onEditClick?: () => void;
  interactive?: boolean;
  onUpdateField?: (field: keyof WorkOrderData | string, value: any) => void;
}

export const HeaderTable: React.FC<HeaderTableProps> = ({
  workOrder,
  onEditClick,
  interactive = true,
}) => {
  const borderOrange = 'border-[#ea7c15]';

  return (
    <div
      onClick={interactive ? onEditClick : undefined}
      className={`w-full bg-white text-black font-['Cairo',sans-serif] text-[11px] leading-tight select-none ${
        interactive ? 'cursor-pointer hover:bg-orange-50/20 transition-colors' : ''
      }`}
      title={interactive ? 'انقر لتعديل بيانات أمر العمل' : undefined}
    >
      {/* Top 3-Row Grid */}
      <table className={`w-full border-collapse border-b ${borderOrange}`}>
        <tbody>
          {/* Row 1 */}
          <tr className="h-7 text-center">
            {/* Logo spanning 3 rows */}
            <td
              rowSpan={3}
              className={`w-[17%] border-l ${borderOrange} p-0 align-middle bg-white`}
            >
              <CompanyLogo
                customLogoUrl={workOrder.companyLogoUrl}
                companyNameAr={workOrder.companyNameAr}
                companyNameEn={workOrder.companyNameEn}
                companyCode={workOrder.companyCode}
              />
            </td>

            {/* Trench Length short badge */}
            <td className={`w-[9%] border-l ${borderOrange} font-bold text-[13px] text-gray-900`}>
              {workOrder.trenchLengthDisplay || '10M'}
            </td>

            {/* Trench Length Label */}
            <td className={`w-[13%] border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              طول الحفريه
            </td>

            {/* Trench Length Value */}
            <td className={`w-[11%] border-l ${borderOrange} font-medium text-gray-900 font-mono`}>
              {workOrder.trenchLength || '10.00 M'}
            </td>

            {/* Asphalt Label */}
            <td className={`w-[13%] border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              اسفلت {'{AS}'}
            </td>

            {/* Order Number Value */}
            <td className={`w-[14%] border-l ${borderOrange} font-bold text-gray-900 font-mono text-[12px]`}>
              {workOrder.orderNumber || '00000000'}
            </td>

            {/* Order Number Label */}
            <td className={`w-[13%] font-bold text-gray-800 bg-white`}>
              رقم البلاغ
            </td>
          </tr>

          {/* Row 2 */}
          <tr className="h-7 text-center">
            {/* Easting Value */}
            <td className={`border-l ${borderOrange} font-mono font-medium text-gray-800 text-[11px]`}>
              {workOrder.easting || '0000000'}
            </td>

            {/* Easting Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              شرقيات
            </td>

            {/* Soil Length Value */}
            <td className={`border-l ${borderOrange} font-medium text-gray-900 font-mono`}>
              {workOrder.soilLength || '0.00M'}
            </td>

            {/* Soil Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              ترابية {'{NG}'}
            </td>

            {/* Station Number Value */}
            <td className={`border-l ${borderOrange} font-bold text-gray-900 font-mono text-[12px]`}>
              {workOrder.stationNumber || '0000'}
            </td>

            {/* Station Number Label */}
            <td className={`font-bold text-gray-800 bg-white`}>
              رقم محطة
            </td>
          </tr>

          {/* Row 3 */}
          <tr className="h-7 text-center">
            {/* Northing Value */}
            <td className={`border-l ${borderOrange} font-mono font-medium text-gray-800 text-[11px]`}>
              {workOrder.northing || '0000000'}
            </td>

            {/* Northing Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              شماليات
            </td>

            {/* Tile Length Value */}
            <td className={`border-l ${borderOrange} font-medium text-gray-900 font-mono`}>
              {workOrder.tileLength || '0.00M'}
            </td>

            {/* Tile Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              بلاط {'{T}'}
            </td>

            {/* District Value */}
            <td className={`border-l ${borderOrange} font-bold text-gray-900`}>
              {workOrder.district || 'الحرازات'}
            </td>

            {/* District Label */}
            <td className={`font-bold text-gray-800 bg-white`}>
              المنطقه
            </td>
          </tr>
        </tbody>
      </table>

      {/* Breakdown Row: Welds, Cables, Station, Lugs, Terminations, Date, Temp Cable */}
      <table className="w-full border-collapse text-center">
        <thead>
          {/* Main Category Header Row */}
          <tr className={`h-6 border-b ${borderOrange}`}>
            {/* لحام (3 sub-columns) */}
            <th colSpan={3} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              لحام
            </th>

            {/* كيبل (4 sub-columns) */}
            <th colSpan={4} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              كيبل
            </th>

            {/* محطة */}
            <th className={`border-l ${borderOrange} font-bold text-gray-800 w-[4.5%]`}>
              محطة
            </th>

            {/* لقز (4 sub-columns) */}
            <th colSpan={4} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              لقز
            </th>

            {/* نهاية (4 sub-columns) */}
            <th colSpan={4} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              نهاية
            </th>

            {/* تاريخ تسليم Value & Label Container (ColSpan 2) */}
            <th colSpan={2} className="p-0 border-collapse">
              <div className="flex h-full items-center">
                <span className={`w-1/2 border-l ${borderOrange} font-mono font-medium text-gray-900 text-[10px]`}>
                  {workOrder.deliveryDate || '30/5/2026'}
                </span>
                <span className="w-1/2 font-bold text-gray-800 text-[10px]">
                  تاريخ تسليم
                </span>
              </div>
            </th>
          </tr>

          {/* Sub-header sizes row */}
          <tr className={`h-6 border-b ${borderOrange} text-[10px] text-gray-800 font-mono font-bold`}>
            {/* لحام: 500, 300, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* كيبل: 500, 300, 185, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>185</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* محطة */}
            <th className={`border-l ${borderOrange} w-[4.5%]`}>محطة</th>

            {/* لقز: 500, 300, 185, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>185</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* نهاية: 500, 300, 185, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>185</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* كيبل مؤقت Value & Label */}
            <th colSpan={2} className="p-0 border-collapse">
              <div className="flex h-full items-center">
                <span className={`w-1/2 border-l ${borderOrange} font-mono font-medium text-gray-900 text-[10px]`}>
                  {workOrder.tempCable || '0000'}
                </span>
                <span className="w-1/2 font-bold text-gray-800 text-[10px] font-['Cairo']">
                  كيبل مؤقت
                </span>
              </div>
            </th>
          </tr>
        </thead>

        {/* Quantities Values Row */}
        <tbody>
          <tr className="h-6 font-mono font-bold text-[11px] text-gray-900">
            {/* لحام values */}
            <td className={`border-l ${borderOrange}`}>{workOrder.welds.w500}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.welds.w300}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.welds.w70}</td>

            {/* كيبل values */}
            <td className={`border-l ${borderOrange}`}>{workOrder.cables.c500}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.cables.c300}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.cables.c185}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.cables.c70}</td>

            {/* محطة value */}
            <td className={`border-l ${borderOrange}`}>{workOrder.stationCount}</td>

            {/* لقز values */}
            <td className={`border-l ${borderOrange}`}>{workOrder.lugs.l500}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.lugs.l300}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.lugs.l185}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.lugs.l70}</td>

            {/* نهاية values */}
            <td className={`border-l ${borderOrange}`}>{workOrder.terminations.t500}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.terminations.t300}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.terminations.t185}</td>
            <td className={`border-l ${borderOrange}`}>{workOrder.terminations.t70}</td>

            {/* Empty balance cells matching the template */}
            <td className={`border-l ${borderOrange} w-[10%]`}></td>
            <td className="w-[10%]"></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
