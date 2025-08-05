-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Mar 06, 2025 at 04:31 PM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `proj_node`
--

-- --------------------------------------------------------

--
-- Table structure for table `logs`
--

CREATE TABLE `logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `sunday` varchar(50) DEFAULT NULL,
  `monday` varchar(50) DEFAULT NULL,
  `tuesday` varchar(50) DEFAULT NULL,
  `wednesday` varchar(50) DEFAULT NULL,
  `thursday` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `logs`
--

INSERT INTO `logs` (`id`, `user_id`, `sunday`, `monday`, `tuesday`, `wednesday`, `thursday`, `created_at`) VALUES
(3, 7, 'Evening', 'Evening', 'Night', 'Morning', 'Off', '2025-03-05 21:48:35'),
(4, 7, 'Morning', 'Evening', 'Night', 'Off', 'Off', '2025-03-05 22:35:41'),
(5, 7, 'Morning', 'Evening', 'Night', 'Night', 'Off', '2025-03-05 22:40:11'),
(6, 7, 'Morning', 'Night', 'Night', 'Evening', 'Morning', '2025-03-05 22:40:58'),
(7, 8, 'Off', 'Morning', 'Off', 'Evening', 'Off', '2025-03-05 22:46:14'),
(8, 11, 'Off', 'Morning', 'Morning', 'Evening', 'Night', '2025-03-05 22:56:14'),
(9, 7, 'Evening', 'Evening', 'Morning', 'Off', 'Off', '2025-03-05 23:51:06');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`) VALUES
(6, 'Test User', 'test@example.com', '$2b$10$qEvHg837taaRzloXrX9LS.4WUjdMvCdGUuw7dyJqTXSbXLEn7gX.K', 'user'),
(7, 'hsen', 'hsen@example.com', '$2b$10$TTcovGZE96w.XPOQEjpQqe9BMR5HPpmsq5mpEetNQIvbQjyHIm8lO', 'admin'),
(8, 'sujod', 'sujod@example.com', '$2b$10$X2cXpfYwDBHNevpOprwqkemeacIid9aLpJpry7xNa62qIdRRcmyk.', 'user'),
(9, 'Admin User', 'admin@example.com', 'hashed_password_here', 'admin'),
(10, 'Regular User', 'user@example.com', 'hashed_password_here', 'user'),
(11, 'Ibraheem', 'ibraheemwatad@gmail.com', '$2b$10$37hj3ZE8/faEFZkVlmb3/e1AeQXRDzQEXIcAaygnJCFnjIqu1Usha', 'user');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `logs`
--
ALTER TABLE `logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `logs`
--
ALTER TABLE `logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `logs`
--
ALTER TABLE `logs`
  ADD CONSTRAINT `logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
