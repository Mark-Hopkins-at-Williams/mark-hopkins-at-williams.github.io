import Csci381 from "./components/Csci381";
import PdfSlideshowPrototype from "./components/PdfSlideshowPrototype";
import { createHashRouter, RouterProvider } from "react-router-dom";
import "./styles.css";

const App = () => {
  const router = createHashRouter([
    {
      path: "/",
      element: <Csci381 />,
    },
    {
      path: "/pdf-prototype",
      element: <PdfSlideshowPrototype />,
    },
  ]);

  return <RouterProvider router={router} />;
};

export default App;
