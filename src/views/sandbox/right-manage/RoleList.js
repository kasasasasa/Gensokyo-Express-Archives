import React, { useState, useEffect } from "react";
import { Table, Button, Popconfirm, Popover, Switch, message } from "antd";
import { DeleteOutlined, MenuFoldOutlined } from "@ant-design/icons";
import axios from '../../../util/http';

const RoleList = () => {
  const [dataSource, setDataSource] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentRights, setCurrentRights] = useState([]);
  const [currentId, setCurrentId] = useState(null);

  useEffect(() => {
    axios.get("/roles").then(res => {
      setDataSource(res.data);
    });
  }, []);

  // ✅ 删除角色
  const handleDelete = (record) => {
    axios.delete(`/roles/${record.id}`).then(() => {
      setDataSource(dataSource.filter(item => item.id !== record.id));
      message.success("删除成功");
    });
  };

  // ✅ 切换权限（例如：启用/禁用页面权限）
  const switchMenthod = (record) => {
    const newRights =
      record.pagepermisson === 1 ? 0 : 1; // 简单演示，如果是复杂 rights 数组请按需修改

    axios
      .patch(`/roles/${record.id}`, {
        pagepermisson: newRights,
      })
      .then(() => {
        message.success("修改成功");
        setDataSource(
          dataSource.map((item) =>
            item.id === record.id ? { ...item, pagepermisson: newRights } : item
          )
        );
      })
      .catch(() => {
        message.error("修改失败");
      });
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
    },
    {
      title: "角色名称",
      dataIndex: "roleName",
    },
    {
      title: "操作",
      render: (_, record) => (
        <div>
          {/* 删除 */}
          <Popconfirm
            title="你确定要删除？"
            okText="确定"
            cancelText="取消"
            onConfirm={() => handleDelete(record)}
          >
            <Button danger shape="circle" icon={<DeleteOutlined />} />
          </Popconfirm>

          {/* 页面配置 */}
          <Popover
            content={
              <div style={{ textAlign: "center" }}>
                <Switch
                  checked={record.pagepermisson === 1}
                  onChange={() => switchMenthod(record)}
                />
              </div>
            }
            title="页面配置项"
            trigger="click"
          >
            <Button
              type="primary"
              shape="circle"
              icon={<MenuFoldOutlined />}
              onClick={() => {
                setIsModalVisible(true);
                setCurrentRights(record.rights);
                setCurrentId(record.id);
              }}
            />
          </Popover>
        </div>
      ),
    },
  ];

  return <Table dataSource={dataSource} columns={columns} rowKey="id" />;
};

export default RoleList;
