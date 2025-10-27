import React, { useState, useEffect } from 'react';
import { Button, Table, Tag, Popconfirm, message, Popover, Switch } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import axios from '../../../util/http';

export default function RightList() {
  const [dataSource, setDataSource] = useState([]);

  // ✅ 初始化加载数据
  useEffect(() => {
    axios.get('/rights?_embed=children').then((res) => {
      const list = res.data.map((item) => ({
        ...item,
        children: item.children?.length ? item.children : undefined, // ✅ 兼容 children 为空
      }));
      setDataSource(list);
    });
  }, []);

  /* ---------- ✅ 删除操作 ---------- */
  const handleDelete = async (record) => {
    try {
      const targetUrl =
        record.grade === 1
          ? `/rights/${record.id}`
          : `/children/${record.id}`;

      await axios.delete(targetUrl);
      message.success('删除成功');

      // ✅ 本地同步更新
      if (record.grade === 1) {
        setDataSource((prev) => prev.filter((item) => item.id !== record.id));
      } else {
        setDataSource((prev) =>
          prev.map((parent) => ({
            ...parent,
            children: parent.children?.filter((child) => child.id !== record.id),
          }))
        );
      }
    } catch (err) {
      console.error('删除失败：', err);
      message.error('删除失败，请检查网络或服务器');
    }
  };

  /* ---------- ✅ 页面权限切换 ---------- */
  const switchMethod = async (record) => {
    if (!record || record.pagepermisson === undefined) return;

    const newVal = record.pagepermisson === 1 ? 0 : 1;
    const targetUrl =
      record.grade === 1
        ? `/rights/${record.id}`
        : `/children/${record.id}`;

    try {
      await axios.patch(targetUrl, { pagepermisson: newVal });
      message.success('修改成功');

      // ✅ 同步前端状态
      setDataSource((prev) =>
        prev.map((item) =>
          item.id === record.id
            ? { ...item, pagepermisson: newVal }
            : {
                ...item,
                children: item.children?.map((child) =>
                  child.id === record.id
                    ? { ...child, pagepermisson: newVal }
                    : child
                ),
              }
        )
      );
    } catch (err) {
      console.error('更新失败：', err);
      message.error('修改失败，请检查服务器');
    }
  };

  /* ---------- ✅ 表格列配置 ---------- */
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      render: (id) => <b>{id}</b>,
    },
    {
      title: '权限名称',
      dataIndex: 'title',
    },
    {
      title: '权限路径',
      dataIndex: 'key',
      render: (key) => <Tag color="orange">{key}</Tag>,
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

          {/* 页面配置项 */}
          <Popover
            content={
              <div style={{ textAlign: 'center' }}>
                <Switch
                  checked={record.pagepermisson === 1}
                  onChange={() => switchMethod(record)}
                />
              </div>
            }
            title="页面配置项"
            trigger={record.pagepermisson === undefined ? '' : 'click'}
          >
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              disabled={record.pagepermisson === undefined}
            />
          </Popover>
        </div>
      ),
    },
  ];

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      pagination={{ pageSize: 5 }}
      rowKey="id"
    />
  );
}
