import React from "react"
import {HashRouter,Routes,Route} from 'react-router-dom'
import Login from "../views/login/Login"
import NewsSandBox from "../views/sandbox/NewsSandBox"
import News from "../views/news/News"
import Detail from "../views/news/Detail"

export default function IndexRouter(){
    return (
        <HashRouter>
            <Routes>
                <Route path="/login" element={<Login />}/>
                <Route path="/news" element={<News />}/>
                <Route path="/detail/:id" element={<Detail />}/>
                <Route path="/*" element={<NewsSandBox />}/>
            </Routes>
        </HashRouter>
    )
}