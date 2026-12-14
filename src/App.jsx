import React from "react";
import { BrowserRouter } from "react-router-dom";
import { TodoWrapper } from "./components/TodoWrapper";

function App() {
  return (
    <BrowserRouter>
      <TodoWrapper />
    </BrowserRouter>
  );
}

export default App;
