import React from 'react'
import { Form, Button, Input, message } from 'antd';
import {UserOutlined,LockOutlined} from '@ant-design/icons'
import './Login.css'
import Particles from 'react-tsparticles';
import { loadSlim } from 'tsparticles-slim'; 
import axios from '../../util/http';
import { useNavigate } from 'react-router-dom';  

export default function Login() {

  const navigate = useNavigate();  
  const [messageApi, contextHolder] = message.useMessage();

  const particlesInit = async (engine) => {
    await loadSlim(engine);
  };

  const onFinish = (values) =>{
    console.log(values)

    axios.get(`/users?username=${values.username}&password=${values.password}&roleState=true&_expand=role`).then(res=>{
      console.log(res.data)
      if(res.data.length===0){
         messageApi.error('用户名和密码不匹配'); // ② 使用实例
      }else{
        localStorage.setItem("token",JSON.stringify(res.data[0]))
        navigate('/'); 
      }
    })
  }

  return (
    <div style={{
      backgroundImage: 'url(/assets/background.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      height: '100vh',
      width: '100vw',
    }}>
      {contextHolder} 
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={{
          fpsLimit: 60,
          interactivity: {
            events: {
              onClick: { enable: true, mode: 'push' },
              onHover: { enable: true, mode: 'repulse' },
            },
            modes: {
              push: { quantity: 4 },
              repulse: { distance: 100, duration: 0.4 },
            },
          },
          particles: {
            number: { value: 80 },
            size: { value: { min: 1, max: 5 } },
            move: { enable: true, speed: 2 },
          },
        }}
      />
        <div className="formContainer">
          <div className="logintitle">
            幻想乡速报档案
          </div>
          <Form
            name="login"
            style={{ maxWidth: 360 }}
            onFinish={onFinish}
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: 'Please input your Username!' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="Username" />
            </Form.Item>
            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Please input your Password!' }]}
            >
              <Input
                prefix={<LockOutlined />}
                type="password"
                placeholder="Password"
              />
            </Form.Item>

            <div style={{ textAlign: 'right', marginBottom: 16 }}>
              <a href="#/news" style={{ color: '#eb2f96' }}>游客版</a>
            </div>
                        
            <Form.Item>
              <Button block type="primary" htmlType="submit">
                登录
              </Button>
            </Form.Item>
          </Form>
        </div>
    </div>
  )
}
