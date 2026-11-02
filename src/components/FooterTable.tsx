import React from 'react';
import { WorkOrderData } from '../types';

interface FooterTableProps {
  workOrder: WorkOrderData;
  onEditCell?: (roleKey: keyof WorkOrderData['approvals'], field: 'name' | 'date' | 'signature') => void;
  interactive?: boolean;
}

export const FooterTable: React.FC<FooterTableProps> = ({
  workOrder,
  onEditCell,
  interactive = true,
}) => {
  const borderOrange = 'border-[#ea7c15]';

  const roles = [
    { key: 'approval' as const, label: 'الاعتماد' },
    { key: 'itemsReviewer' as const, label: 'مراجعة البنود' },
    { key: 'dataEntry' as const, label: 'مدخل لبيانات' },
    { key: 'boqReceiver' as const, label: 'مستلم المقايسة' },
    { key: 'secEmployee' as const, label: 'موظف الكهرباء' },
    { key: 'contractorRep' as const, label: 'مندوب المقاول' },
  ];

  return (
    <div className="w-full flex justify-end select-none">
      <div className={`w-[85%] border-t border-r ${borderOrange} bg-white text-black font-['Cairo',sans-serif] text-[11px]`}>
        <table className="w-full border-collapse text-center">
          <thead>
            <tr className={`h-6 border-b ${borderOrange} font-bold text-gray-800`}>
              {roles.map((role) => (
                <th
                  key={role.key}
                  className={`border-l ${borderOrange} px-1 font-semibold text-[11px] w-[14.5%]`}
                >
                  {role.label}
                </th>
              ))}
              {/* Row title label column on the right */}
              <th className={`w-[13%] font-bold text-gray-800 border-l ${borderOrange}`}></th>
            </tr>
          </thead>
          <tbody>
            {/* الاسم */}
            <tr className={`h-6 border-b ${borderOrange}`}>
              {roles.map((role) => {
                const data = workOrder.approvals[role.key];
                return (
                  <td
                    key={role.key}
                    onClick={() => interactive && onEditCell?.(role.key, 'name')}
                    className={`border-l ${borderOrange} text-[11px] px-1 font-medium text-gray-800 ${
                      interactive ? 'cursor-pointer hover:bg-orange-50/40' : ''
                    }`}
                  >
                    {data?.name || ''}
                  </td>
                );
              })}
              <td className={`font-bold text-gray-800 border-l ${borderOrange} bg-white`}>
                الاسم
              </td>
            </tr>

            {/* التاريخ */}
            <tr className={`h-6 border-b ${borderOrange}`}>
              {roles.map((role) => {
                const data = workOrder.approvals[role.key];
                return (
                  <td
                    key={role.key}
                    onClick={() => interactive && onEditCell?.(role.key, 'date')}
                    className={`border-l ${borderOrange} text-[10px] font-mono px-1 font-medium text-gray-800 ${
                      interactive ? 'cursor-pointer hover:bg-orange-50/40' : ''
                    }`}
                  >
                    {data?.date || ''}
                  </td>
                );
              })}
              <td className={`font-bold text-gray-800 border-l ${borderOrange} bg-white`}>
                التاريخ
              </td>
            </tr>

            {/* التوقيع */}
            <tr className="h-9">
              {roles.map((role) => {
                const data = workOrder.approvals[role.key];
                return (
                  <td
                    key={role.key}
                    onClick={() => interactive && onEditCell?.(role.key, 'signature')}
                    className={`border-l ${borderOrange} text-[10px] px-1 align-middle relative overflow-hidden ${
                      interactive ? 'cursor-pointer hover:bg-orange-50/40' : ''
                    }`}
                    title={interactive ? 'انقر لإضافة توقيع أو ختم' : undefined}
                  >
                    {data?.signature ? (
                      <div className="h-8 flex items-center justify-center">
                        <img
                          src={data.signature}
                          alt="Signature"
                          className="max-h-7 max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      <span className="text-gray-300 text-[10px]">
                        {interactive ? '—' : ''}
                      </span>
                    )}
                  </td>
                );
              })}
              <td className={`font-bold text-gray-800 border-l ${borderOrange} bg-white align-middle`}>
                التوقيـــــع
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
