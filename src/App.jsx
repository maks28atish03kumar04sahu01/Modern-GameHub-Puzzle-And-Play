import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

const Header = lazy(() => import("./Components/Pages/Header"));
const Footer = lazy(() => import("./Components/Pages/Footer"));

const Error = lazy(() => import("./Components/Utils/Error"));
const Skleton = lazy(() => import("./Components/Utils/Skleton"))

const Home = lazy(() => import("./Components/Pages/Home"));
const SnakeFruit = lazy(() => import("./Components/Pages/SnakeFruit"));
const TicTacToe = lazy(() => import("./Components/Pages/TicTacToe"));
const BricksBreaker = lazy(() => import("./Components/Pages/BricksBreaker"));
const Sudoku = lazy(() => import("./Components/Pages/Sudoku"));
const Tetris = lazy(() => import("./Components/Pages/Tetris"));
const NumberPuzzle = lazy(() => import("./Components/Pages/NumberPuzzle"));
const MemoryGame = lazy(() => import("./Components/Pages/MemoryGame"));
const PasswordGame = lazy(() => import("./Components/Pages/PasswordGame"));

const App = () => {
    return (
        <>
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Suspense fallback={<Skleton />}>
                    <Routes>
                        <Route element={<MainLayout />}>
                            <Route path= "/" element = {<Navigate to="/atish/api/gamehub/puzzle/play/v1/home" replace/>} />
                            <Route path= "/atish/api/gamehub/puzzle/play/v1/home" element={<Home />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/snakefruit" element={<SnakeFruit />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/tictactoe" element={<TicTacToe />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/bricksbreaker" element={<BricksBreaker />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/sudoku" element={<Sudoku />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/tetris" element={<Tetris />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/numberpuzzle" element={<NumberPuzzle />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/memorygame" element={<MemoryGame />} />
                            <Route path="/atish/api/gamehub/puzzle/play/v1/passwordgame" element={<PasswordGame />} />
                        </Route>
                        <Route path="*" element={<Error />} />
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </>
    );
}
const MainLayout = () => {
    return (
        <>
            <Header />
            <Outlet />
            <Footer />
        </>
    );
};
export default App;