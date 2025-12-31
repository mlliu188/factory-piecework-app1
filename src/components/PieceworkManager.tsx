import React, { useState, useEffect, useRef } from 'react';

interface PieceworkRecord {
  id: string;
  employeeName: string;
  date: string;
  item: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
}

interface PieceworkManagerProps {
  username: string;
}

const PieceworkManager: React.FC<PieceworkManagerProps> = ({ username }) => {
  const [records, setRecords] = useState<PieceworkRecord[]>([]);
  const [employeeName, setEmployeeName] = useState('');
  
  const getCurrentLocalDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份从0开始
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const [date, setDate] = useState(getCurrentLocalDate());
  const [item, setItem] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(1);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  // 添加编辑功能相关状态
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editingEmployeeName, setEditingEmployeeName] = useState('');
  const [editingDate, setEditingDate] = useState('');
  const [editingItem, setEditingItem] = useState('');
  const [editingQuantity, setEditingQuantity] = useState(1);
  const [editingUnitPrice, setEditingUnitPrice] = useState(1);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentUsernameRef = useRef(username);

  // 更新当前username的ref
  useEffect(() => {
    currentUsernameRef.current = username;
  }, [username]);

  // 保存数据到localStorage，根据用户名隔离
  useEffect(() => {
    const currentUsername = currentUsernameRef.current;
    if (!currentUsername || !isDataLoaded) return;
    
    try {
      const key = `pieceworkRecords_${currentUsername}`;
      localStorage.setItem(key, JSON.stringify(records));
    } catch (error) {
      console.error('保存数据到localStorage失败:', error);
      alert('保存数据失败，请尝试导出记录');
    }
  }, [records, isDataLoaded]);

  // 从localStorage加载数据，根据用户名隔离
  useEffect(() => {
    if (!username) {
      console.log('未提供用户名，跳过数据加载');
      return;
    }
    
    try {
      const key = `pieceworkRecords_${username}`;
      const savedRecords = localStorage.getItem(key);
      
      if (savedRecords) {
        const parsedRecords = JSON.parse(savedRecords);
        if (Array.isArray(parsedRecords)) {
          setRecords(parsedRecords);
        } else {
          setRecords([]);
        }
      } else {
        setRecords([]);
      }
      
      // 从localStorage获取用户信息
      const userInfo = localStorage.getItem('currentUserInfo');
      if (userInfo) {
        const parsedUserInfo = JSON.parse(userInfo);
        if (parsedUserInfo.name) {
          setEmployeeName(parsedUserInfo.name);
        }
      }
      
      setIsDataLoaded(true);
    } catch (error) {
      console.error('从localStorage加载数据失败:', error);
      setRecords([]);
      setIsDataLoaded(true);
    }
  }, [username]);

  // 过滤记录基于日期范围
  const filteredRecords = records.filter(record => {
    const recordDate = new Date(record.date);
    
    if (!startDate && !endDate) return true;
    
    const start = startDate ? new Date(startDate) : new Date(0); // 默认为1970-01-01
    const end = endDate ? new Date(endDate) : new Date(8640000000000000); // 默认为9999-12-31
    
    return recordDate >= start && recordDate <= end;
  });

  const calculateTotal = () => {
    return (quantity * unitPrice).toFixed(2);
  };
  
  // 计算编辑模式下的总金额
  const calculateEditingTotal = () => {
    return (editingQuantity * editingUnitPrice).toFixed(2);
  };

  const addRecord = () => {
    if (!employeeName || !date || !item) {
      alert('请填写完整信息');
      return;
    }

    const totalAmount = quantity * unitPrice;
    const newRecord: PieceworkRecord = {
      id: Date.now().toString(),
      employeeName,
      date,
      item,
      quantity,
      unitPrice,
      totalAmount
    };

    setRecords([...records, newRecord]);
    setItem('');
    setQuantity(1);
    setUnitPrice(1);
  };

  const deleteRecord = (id: string) => {
    setRecords(records.filter(record => record.id !== id));
  };

  // 开始编辑记录
  const startEdit = (record: PieceworkRecord) => {
    setEditingRecordId(record.id);
    setEditingEmployeeName(record.employeeName);
    setEditingDate(record.date);
    setEditingItem(record.item);
    setEditingQuantity(record.quantity);
    setEditingUnitPrice(record.unitPrice);
  };

  // 保存编辑后的记录
  const saveEdit = () => {
    if (!editingEmployeeName || !editingDate || !editingItem) {
      alert('请填写完整信息');
      return;
    }

    const totalAmount = editingQuantity * editingUnitPrice;
    setRecords(records.map(record => 
      record.id === editingRecordId 
        ? { ...record, employeeName: editingEmployeeName, date: editingDate, item: editingItem, quantity: editingQuantity, unitPrice: editingUnitPrice, totalAmount }
        : record
    ));
    setEditingRecordId(null);
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingRecordId(null);
  };

  const clearAllRecords = () => {
    if (window.confirm('确定要清空所有记录吗？此操作不可恢复。')) {
      setRecords([]);
    }
  };

  // 清除日期过滤
  const clearDateFilter = () => {
    setStartDate('');
    setEndDate('');
  };

  // 导出记录为CSV文件（兼容Excel）
  const exportRecords = () => {
    const exportData = filteredRecords.length > 0 ? filteredRecords : records;
    if (exportData.length === 0) {
      alert('没有记录可以导出');
      return;
    }
    
    try {
      // CSV表头
      const headers = ['日期', '员工姓名', '项目', '数量', '单价', '金额'];
      // 转换数据行
      const csvRows = exportData.map(record => [
        record.date,
        record.employeeName,
        record.item,
        record.quantity.toString(),
        record.unitPrice.toFixed(2),
        record.totalAmount.toFixed(2)
      ]);
      // 合并表头和数据
      const csvContent = [
        headers.join(','),
        ...csvRows.map(row => row.join(','))
      ].join('\n');
      
      const dataBlob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      
      // 根据是否有过滤条件，设置不同的文件名
      const dateRangeStr = startDate || endDate 
        ? `_${startDate || '全部'}_${endDate || '全部'}` 
        : '';
      
      link.download = `记件记录_${username}_${new Date().toISOString().split('T')[0]}${dateRangeStr}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      alert('记录导出成功');
    } catch (error) {
      console.error('导出记录失败:', error);
      alert('导出记录失败');
    }
  };

  // 导入记录
  const importRecords = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // 处理文件导入
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const fileContent = e.target?.result as string;
        let importedData: PieceworkRecord[] = [];
        
        if (file.name.endsWith('.json')) {
          // 处理JSON文件
          importedData = JSON.parse(fileContent);
        } else if (file.name.endsWith('.csv')) {
          // 处理CSV文件
          const lines = fileContent.split('\n');
          if (lines.length < 2) {
            throw new Error('CSV文件格式不正确');
          }
          
          // 跳过表头，处理数据行
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            const [date, employeeName, item, quantityStr, unitPriceStr, totalAmountStr] = line.split(',');
            
            if (!date || !employeeName || !item) {
              continue; // 跳过格式不正确的行
            }
            
            const quantity = parseInt(quantityStr);
            const unitPrice = parseFloat(unitPriceStr);
            const totalAmount = parseFloat(totalAmountStr);
            
            if (isNaN(quantity) || isNaN(unitPrice) || isNaN(totalAmount)) {
              continue; // 跳过数值格式不正确的行
            }
            
            importedData.push({
              id: Date.now().toString() + i,
              date,
              employeeName,
              item,
              quantity,
              unitPrice,
              totalAmount
            });
          }
        } else {
          throw new Error('不支持的文件格式');
        }
        
        // 验证导入的数据格式
        if (Array.isArray(importedData) && importedData.length > 0) {
          if (window.confirm('确定要导入记录吗？这将替换当前所有记录。')) {
            setRecords(importedData);
            alert('记录导入成功');
          }
        } else {
          alert('导入的文件格式无效或没有数据');
        }
      } catch (error) {
        console.error('导入记录失败:', error);
        alert('导入记录失败，文件格式错误');
      }
    };
    
    reader.readAsText(file, 'utf-8');
    
    // 重置文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 计算过滤后的记录汇总
  const filteredTotalAmount = filteredRecords.reduce((sum, record) => sum + record.totalAmount, 0);
  const filteredTotalRecords = filteredRecords.length;

  return (
    <div className="piecework-manager">
      <div className="form-container">
        <div className="form-group">
          <label htmlFor="employeeName">员工姓名:</label>
          <input
            type="text"
            id="employeeName"
            value={employeeName}
            onChange={(e) => setEmployeeName(e.target.value)}
            placeholder="输入员工姓名"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="date">日期:</label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="item">工序名称:</label>
          <input
            type="text"
            id="item"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            placeholder="输入工序名称"
          />
        </div>
        
        <div className="form-group form-group-right">
          <label htmlFor="quantity">数量:</label>
          <input
            type="number"
            id="quantity"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="unitPrice">单价:</label>
          <input
            type="number"
            id="unitPrice"
            min="0.01"
            step="0.01"
            value={unitPrice}
            onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
          />
        </div>
        
        <div className="form-group">
          <label>小计:</label>
          <div className="total-display">{calculateTotal()} 元</div>
        </div>
        
        <button onClick={addRecord} className="add-btn">添加记录</button>
        
      </div>

      <div className="summary">
        <h3>汇总</h3>
        {startDate || endDate ? (
          <>
            <p>过滤后总金额: <strong>{filteredTotalAmount.toFixed(2)} 元</strong></p>
            <p>过滤后总记录数: <strong>{filteredTotalRecords} 条</strong></p>
            <p>全部记录数: <strong>{records.length} 条</strong></p>
          </>
        ) : (
          <>
            <p>总金额: <strong>{filteredTotalAmount.toFixed(2)} 元</strong></p>
            <p>总记录数: <strong>{filteredTotalRecords} 条</strong></p>
          </>
        )}
        {records.length > 0 && (
          <button onClick={clearAllRecords} className="clear-btn">清空所有记录</button>
        )}
      </div>

      {/* 日期范围过滤 */}
      <div className="date-filter">
        <div className="filter-controls">
          <div className="form-group">
            <label htmlFor="startDate">开始日期:</label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="endDate">结束日期:</label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          
          {(startDate || endDate) && (
            <button onClick={clearDateFilter} className="clear-filter-btn">清除过滤</button>
          )}
        </div>
      </div>
      
      <div className="records-list">
        <h3>记录列表</h3>
        {filteredTotalRecords === 0 ? (
          <p>暂无记录</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>日期</th>
                <th>员工</th>
                <th>工序</th>
                <th>数量</th>
                <th>单价</th>
                <th>金额</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  {/* 日期列 */}
                  {editingRecordId === record.id ? (
                    <td>
                      <input
                        type="date"
                        value={editingDate}
                        onChange={(e) => setEditingDate(e.target.value)}
                      />
                    </td>
                  ) : (
                    <td>{record.date}</td>
                  )}
                  
                  {/* 员工名列 */}
                  {editingRecordId === record.id ? (
                    <td>
                      <input
                        type="text"
                        value={editingEmployeeName}
                        onChange={(e) => setEditingEmployeeName(e.target.value)}
                        placeholder="员工姓名"
                      />
                    </td>
                  ) : (
                    <td>{record.employeeName}</td>
                  )}
                  
                  {/* 工序列 */}
                  {editingRecordId === record.id ? (
                    <td>
                      <input
                        type="text"
                        value={editingItem}
                        onChange={(e) => setEditingItem(e.target.value)}
                        placeholder="工序名称"
                      />
                    </td>
                  ) : (
                    <td>{record.item}</td>
                  )}
                  
                  {/* 数量列 */}
                  {editingRecordId === record.id ? (
                    <td>
                      <input
                        type="number"
                        min="1"
                        value={editingQuantity}
                        onChange={(e) => setEditingQuantity(parseInt(e.target.value) || 1)}
                      />
                    </td>
                  ) : (
                    <td>{record.quantity}</td>
                  )}
                  
                  {/* 单价列 */}
                  {editingRecordId === record.id ? (
                    <td>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={editingUnitPrice}
                        onChange={(e) => setEditingUnitPrice(parseFloat(e.target.value) || 0)}
                      />
                    </td>
                  ) : (
                    <td>{record.unitPrice.toFixed(2)}</td>
                  )}
                  
                  {/* 金额列 */}
                  {editingRecordId === record.id ? (
                    <td>{calculateEditingTotal()}</td>
                  ) : (
                    <td>{record.totalAmount.toFixed(2)}</td>
                  )}
                  
                  {/* 操作列 */}
                  <td>
                    {editingRecordId === record.id ? (
                      <>
                        <button onClick={saveEdit} className="save-btn">保存</button>
                        <button onClick={cancelEdit} className="cancel-btn">取消</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(record)} className="edit-btn">编辑</button>
                        <button onClick={() => deleteRecord(record.id)} className="delete-btn">删除</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {/* 导出/导入功能区 */}
      <div className="export-import-section">
        <button onClick={exportRecords} className="export-btn">
          {startDate || endDate ? '导出过滤记录(CSV)' : '导出所有记录(CSV)'}
        </button>
        <button onClick={importRecords} className="import-btn">导入记录</button>
        <input
          type="file"
          accept=".json,.csv"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
};

export default PieceworkManager;