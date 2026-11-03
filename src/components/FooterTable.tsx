import React, { useRef } from 'react';
import { WorkOrderData } from '../types';

interface FooterTableProps {
  workOrder: WorkOrderData;
  setWorkOrder?: React.Dispatch<React.SetStateAction<WorkOrderData>>;
  onEditCell?: (roleKey: keyof WorkOrderData['approvals'], field: 'name' | 'date' | 'signature') => void;
  interactive?: boolean;
}

export const FooterTable: React.FC<FooterTableProps> = ({
  workOrder,
  setWorkOrder,
  onEditCell,
  interactive = true,
}) => {
  const borderOrange = 'border-[#ea7c15]';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeRoleRef = useRef<keyof WorkOrderData['approvals'] | null>(null);

  const roles = [
    { key: 'approval' as const, label: 'الاعتماد' },
    { key: 'itemsReviewer' as const, label: 'مراجعة البنود' },
    { key: 'dataEntry' as const, label: 'مدخل لبيانات' },
    { key: 'boqReceiver' as const, label: 'مستلم المقايسة' },
    { key: 'secEmployee' as const, label: 'موظف الكهرباء' },
    { key: 'contractorRep' as const, label: 'مندوب المقاول' },
  ];

  const handleFieldChange = (
    role: keyof WorkOrderData['approvals'],
    field: 'name' | 'date',
    value: string
  ) => {
    if (!setWorkOrder) return;
    setWorkOrder((prev) => ({
      ...prev,
      approvals: {
        ...prev.approvals,
        [role]: {
          ...prev.approvals[role],
          [field]: value,
        },
      },
    }));
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const role = activeRoleRef.current;
    if (file && role && setWorkOrder) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setWorkOrder((prev) => ({
          ...prev,
          approvals: {
            ...prev.approvals,
            [role]: {
              ...prev.approvals[role],
              signature: dataUrl,
              date: prev.approvals[role]?.date || prev.deliveryDate || '30/5/2026',
            },
          },
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureClick = (roleKey: keyof WorkOrderData['approvals']) => {
    if (onEditCell) {
      onEditCell(roleKey, 'signature');
    } else {
      activeRoleRef.current = roleKey;
      fileInputRef.current?.click();
    }
  };

  const inputBaseClass =
    'w-full h-full text-center bg-transparent border-0 focus:outline-none focus:bg-orange-100/60 hover:bg-orange-50/40 rounded text-inherit font-inherit py-0.5 px-0.5 transition-colors';

  return (
    <div className="w-full flex justify-end select-none">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleSignatureUpload}
        className="hidden"
      />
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
            {/* الاسم (Inline Editable) */}
            <tr className={`h-6 border-b ${borderOrange}`}>
              {roles.map((role) => {
                const data = workOrder.approvals[role.key];
                return (
                  <td
                    key={role.key}
                    className={`border-l ${borderOrange} text-[11px] p-0 font-medium text-gray-800`}
                  >
                    <input
                      type="text"
                      value={data?.name || ''}
                      onChange={(e) => handleFieldChange(role.key, 'name', e.target.value)}
                      placeholder="—"
                      className={inputBaseClass}
                      title="اكتب الاسم مباشرة هنا"
                    />
                  </td>
                );
              })}
              <td className={`font-bold text-gray-800 border-l ${borderOrange} bg-white`}>
                الاسم
              </td>
            </tr>

            {/* التاريخ (Inline Editable) */}
            <tr className={`h-6 border-b ${borderOrange}`}>
              {roles.map((role) => {
                const data = workOrder.approvals[role.key];
                return (
                  <td
                    key={role.key}
                    className={`border-l ${borderOrange} text-[10px] font-mono p-0 font-medium text-gray-800`}
                  >
                    <input
                      type="text"
                      value={data?.date || ''}
                      onChange={(e) => handleFieldChange(role.key, 'date', e.target.value)}
                      placeholder="—"
                      className={`${inputBaseClass} font-mono text-[10px]`}
                      title="اكتب التاريخ مباشرة هنا"
                    />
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
                    onClick={() => interactive && handleSignatureClick(role.key)}
                    className={`border-l ${borderOrange} text-[10px] px-1 align-middle relative overflow-hidden ${
                      interactive ? 'cursor-pointer hover:bg-orange-50/40' : ''
                    }`}
                    title={interactive ? 'انقر لإدراج التوقيع أو رفعه مباشرة' : undefined}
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
                      <span className="text-gray-400 text-[10px] hover:text-orange-600 font-bold">
                        {interactive ? '+ توقيع' : ''}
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
