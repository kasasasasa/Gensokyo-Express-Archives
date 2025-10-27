import React, { useState, useEffect, useRef, useContext } from 'react';
import { Button, Table, Popconfirm, Form, Input } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import axios from '../../../util/http';

export default function NewsCategory() {
  const [dataSource, setDataSource] = useState([]);

  // ✅ 初始化加载数据
  useEffect(() => {
    axios.get('/categories').then((res) => {
      setDataSource(res.data);
    });
  }, []);

  const handleSave = (record) => {
    setDataSource(
      dataSource.map(item => {
        if (item.id === record.id) {
          return { id: item.id, title: record.title, value: record.title };
        }
        return item;   
      })
    );
    axios.patch(`/categories/${record.id}`,{
      title:record.title,
      value:record.title
    })
  };

  /* ---------- ✅ 删除操作 ---------- */
  const handleDelete = async (item) => {
    setDataSource(dataSource.filter(data => data.id !== item.id))
    axios.delete(`/categories/${item.id}`)
  };

  /* ---------- ✅ 表格列配置 ---------- */
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      render: (id) => <b>{id}</b>,
    },
    {
      title: '栏目名称',
      dataIndex: 'title',
      onCell: record => ({
        record,
        editable: true,
        dataIndex: 'title',
        title: '栏目名称',
        handleSave:handleSave,
      }),
    },
    {
      title: '操作',
      render: (_, record) => (
        <div>
          {/* 删除按钮 */}
          <Popconfirm
            title="确定要删除此权限吗？"
            okText="确定"
            cancelText="取消"
            onConfirm={() => handleDelete(record)}
          >
            <Button
              danger
              shape="circle"
              icon={<DeleteOutlined />}
              style={{ marginRight: 8 }}
            />
          </Popconfirm>
        </div>
      ),
    },
  ];

  const EditableContext = React.createContext(null);
  const EditableRow = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
      <Form form={form} component={false}>
        <EditableContext.Provider value={form}>
          <tr {...props} />
        </EditableContext.Provider>
      </Form>
    );
  };
  const EditableCell = ({
    title,
    editable,
    children,
    dataIndex,
    record,
    handleSave,
    ...restProps
  }) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef(null);
    const form = useContext(EditableContext);
    useEffect(() => {
      if (editing) {
        inputRef.current?.focus();
      }
    }, [editing]);
    const toggleEdit = () => {
      setEditing(!editing);
      form.setFieldsValue({ [dataIndex]: record[dataIndex] });
    };
    const save = async () => {
      try {
        const values = await form.validateFields();
        toggleEdit();
        handleSave({ ...record, ...values });
      } catch (errInfo) {
        console.log('Save failed:', errInfo);
      }
    };
    let childNode = children;
    if (editable) {
      childNode = editing ? (
        <Form.Item
          style={{ margin: 0 }}
          name={dataIndex}
          rules={[{ required: true, message: `${title} is required.` }]}
        >
          <Input ref={inputRef} onPressEnter={save} onBlur={save} />
        </Form.Item>
      ) : (
        <div
          className="editable-cell-value-wrap"
          style={{ paddingInlineEnd: 24 }}
          onClick={toggleEdit}
        >
          {children}
        </div>
      );
    }
    return <td {...restProps}>{childNode}</td>;
  };

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      pagination={{ pageSize: 5 }}
      rowKey={item=>item.id}
      components={{
        body: {
          row: EditableRow,
          cell: EditableCell,
        }
      }} //可编辑单元格
    />
  );
}
