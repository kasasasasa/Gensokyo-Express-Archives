import React, { useEffect, useState, useRef } from 'react'
import { Card, Col, Row, List, Avatar, Drawer } from 'antd'
import { EditOutlined, EllipsisOutlined, SettingOutlined } from '@ant-design/icons'
import axios from '../../../util/http';
import * as Echarts from 'echarts'
import _ from 'lodash'

const { Meta } = Card

export default function Home() {
  const [viewList, setviewList] = useState([])
  const [starList, setstarList] = useState([])
  const [allList, setallrList] = useState([])
  const [visible, setvisible] = useState(false)
  const colors = ['#ffe4e6','#ffc2c7','#ffa6b7','#ff8da1','#ff748c','#ff5c7a'];
  const barRef = useRef()
  const pieRef = useRef()
  useEffect(()=>{
  axios.get("/news?publishState=2&_expand=category&_sort=view&_order=desc&_limit=6").then(res=>{
      //console.log(res.data)
      setviewList(res.data)
    })
  },[])

  useEffect(()=>{
  axios.get("/news?publishState=2&_expand=category&_sort=star&_order=desc&_limit=6").then(res=>{
      //console.log(res.data)
      setstarList(res.data)
    })
  },[])

  useEffect(()=>{

      axios.get("/news?publishState=2&_expand=category").then(res=>{
        //console.log(_.groupBy(res.data,item=>item.category.title))
        renderBarView(_.groupBy(res.data,item=>item.category.title))
      })
      return () =>{
        window.onresize = null
        //销毁onresize
      }
  },[])

  // 第一个 effect 负责加载数据
  useEffect(() => {
    if (visible) {
      axios.get("/news?publishState=2&_expand=category").then(res => {
        setallrList(res.data); // ✅ 只负责更新状态
      });
    }
  }, [visible]);

  // 第二个 effect 负责等 allList 有数据后再画图
  useEffect(() => {
    if (visible && allList.length > 0) {
      const currentList = allList.filter(item => item.author === username);
      const grouped = _.groupBy(currentList, item => item.category.title);
      renderPieView(grouped);
    }
  }, [allList, visible]);

  const renderBarView = (obj)=>{
    // 基于准备好的dom，初始化echarts实例
      var myChart = Echarts.init(barRef.current);

      // 指定图表的配置项和数据
      var option = {
        title: {
          text: '速报分类图示'
        },
        tooltip: {},
        legend: {
          data: ['数量']
        },
        xAxis: {
          data: Object.keys(obj),
          axisLabel:{
            rotate:"45",
            interval:0
          }
        },
        yAxis: {
          minInterval: 1
        },
        series: [
          {
            name: '数量',
            type: 'bar',
            color: colors,  
            data: Object.values(obj).map(item=>item.length),
            itemStyle: {
              color: (params) => colors[params.dataIndex % colors.length]
            }
          }
        ]
      };

      // 使用刚指定的配置项和数据显示图表。
      myChart.setOption(option);

      window.onresize = () =>{
        //自适应
        myChart.resize()
      }
  }

  const renderPieView = (obj)=>{
    var currentList = allList.filter(item=>item.author===username)
    var groupObj = _.groupBy(currentList,item=>item.category.title)
    //console.log(groupObj)

    var list = []
    for(var i in groupObj){
      list.push({
        name:i,
        value:groupObj[i].length
      })
    }

    if (!pieRef.current) return;
    Echarts.dispose(pieRef.current); // ✅ 清除旧实例
    var myChart = Echarts.init(pieRef.current);
    var option;

    option = {
      title: {
        text: `${username} 速报分类图示`,
        //subtext: 'Fake Data',
        left: 'center'
      },
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '发布数量',
          type: 'pie',
          radius: '50%',
          data: list,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    };

    option && myChart.setOption(option);
  }

  const {username,region,role:{roleName}} = JSON.parse(localStorage.getItem("token"))

  return (
    <div>
        <Row gutter={16}>
          <Col span={8}>
            <Card title="用户最常浏览" variant="borderless">
              <List
                dataSource={viewList}
                renderItem={item => (
                  <List.Item>
                    <a href={`#/news-manage/preview/${item.id}`} style={{ color: '#eb2f96' }}>{item.title}</a>
                  </List.Item>
                )}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card title="用户点赞最多" variant="borderless">
              <List
                dataSource={starList}
                renderItem={item => (
                  <List.Item>
                    <a href={`#/news-manage/preview/${item.id}`} style={{ color: '#eb2f96' }}>{item.title}</a>
                  </List.Item>
                )}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card
              cover={
                <img
                  draggable={false}
                  alt="example"
                  src="https://gw.alipayobjects.com/zos/rmsportal/JiqGstEfoWAOHiTxclqi.png"
                />
              }
              actions={[
                <SettingOutlined key="setting" onClick={()=>{
                  setTimeout(()=>{
                    setvisible(true)
                  },0)
                }}/>,
              ]}
            >
              <Meta
                avatar={<Avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=8" />}
                title={username}
                description={
                  <div>
                    <b style={{ color: '#eb2f96' }}>{region?region:"幻想乡"}</b>
                    <span style={{
                      paddingLeft:"10px"
                    }}>{roleName}</span>
                  </div>
                }
              />
            </Card>
          </Col>
        </Row>
        <Drawer
          title="个人速报分类"
          closable={{ 'aria-label': 'Close Button' }}
          width="400px"
          onClose={() =>{
            setvisible(false)
          }}
          open={visible}
        >
          <div ref={pieRef} style={{
            width:"100%",
            height:"400px",
            marginTop:"30px"
          }}></div>
        </Drawer>

        <div ref={barRef} style={{
          width:"100%",
          height:"400px",
          marginTop:"30px"
        }}></div>

    </div>
  )
}
