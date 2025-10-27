import React, { useState, useEffect } from 'react';
import { Button, Table, Popconfirm, message, Space, Tooltip } from 'antd';
import axios from '../../../util/http';
import { DeleteOutlined, EditOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';

export default function NewsDraft() {
  const [dataSource, setDataSource] = useState([]);
  const navigate = useNavigate();
  const { username } = JSON.parse(localStorage.getItem("token")) || {};

  /* ---------- 加载速报草稿 ---------- */
  useEffect(() => {
    if (!username) return;
    axios
      .get(`http://localhost:5000/news?author=${username}&auditState=0&_expand=category`)
      .then(res => setDataSource(res.data))
      .catch(() => message.error('获取草稿失败，请稍后重试'));
  }, [username]);

  /* ---------- 删除草稿 ---------- */
  const handleDelete = async (record) => {
    try {
      await axios.delete(`http://localhost:5000/news/${record.id}`);
      setDataSource(prev => prev.filter(item => item.id !== record.id));
      message.success(`《${record.title}》已删除`);
    } catch {
      message.error('删除失败，请稍后再试');
    }
  };

  /* ---------- 提交审核 ---------- */
  const handleSubmitAudit = async (record) => {
    try {
      await axios.patch(`http://localhost:5000/news/${record.id}`, { auditState: 1 });
      setDataSource(prev => prev.filter(item => item.id !== record.id));
      message.success(`《${record.title}》已提交审核`);
      navigate('/audit-manage/list');
    } catch {
      message.error('提交审核失败');
    }
  };

  /* ---------- 编辑草稿 ---------- */
  const handleEdit = (record) => {
    navigate(`/news-manage/update/${record.id}`);
  };

  /* ---------- 表格列 ---------- */
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      render: id => <b>{id}</b>,
    },
    {
      title: '速报标题',
      dataIndex: 'title',
      render: (title, record) => (
        <Link to={`/news-manage/preview/${record.id}`} style={{ color: '#eb2f96' }}>{title}</Link>
      ),
    },
    {
      title: '作者',
      dataIndex: 'author',
    },
    {
      title: '分类信息',
      dataIndex: 'category',
      render: (category) => category?.title || '无分类',
    },
    {
      title: '操作',
      render: (_, record) => (
        <Space>
          <Tooltip title="编辑">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Popconfirm
            title="确定要删除这条草稿吗？"
            okText="确定"
            cancelText="取消"
            onConfirm={() => handleDelete(record)}
          >
            <Tooltip title="删除">
              <Button
                danger
                shape="circle"
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>

          <Tooltip title="提交审核">
            <Button
              type="primary"
              shape="circle"
              icon={<UploadOutlined />}
              onClick={() => handleSubmitAudit(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Table
        dataSource={dataSource}
        columns={columns}
        rowKey={item => item.id}
        pagination={{ pageSize: 5 }}
      />
    </div>
  );
}
