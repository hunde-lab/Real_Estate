-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 23, 2026 at 09:39 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `real_estate_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `user_name` varchar(150) NOT NULL DEFAULT 'System',
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(100) NOT NULL,
  `entity_id` int(11) DEFAULT NULL,
  `details` text DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `user_name`, `action`, `entity_type`, `entity_id`, `details`, `ip_address`, `created_at`) VALUES
(1, 1, 'Super Administrator', 'INITIALIZE_SYSTEM', 'SYSTEM', 1, '{\"message\":\"System initialized with default settings and seed inventory.\"}', NULL, '2026-10-12 23:17:22'),
(2, 2, 'Yonas Alemu (Property Manager)', 'UNIT_STATUS_CHANGED', 'UNIT', 10, '{\"unit_number\":\"A-802\",\"old_status\":\"AVAILABLE\",\"new_status\":\"SOLD\",\"price\":7000000}', NULL, '2026-10-12 23:17:22'),
(3, 3, 'Abebe Tadesse (Senior Agent)', 'INQUIRY_STATUS_UPDATED', 'INQUIRY', 1, '{\"status\":\"FOLLOW_UP\",\"note\":\"Customer requested 3-stage installment breakdown.\"}', NULL, '2026-10-12 23:17:22'),
(4, 5, 'Dawit Kebede', 'SUBMIT_INQUIRY', 'INQUIRY', 4, '{\"property\":\"Bole Residence - Block A - Floor 8 - Unit A-801 (1 Bedroom)\",\"price\":\"5000000.00\"}', '::1', '2026-10-14 22:26:19'),
(5, 1, 'Super Administrator', 'ASSIGN_AGENT', 'INQUIRY', 4, '{\"assigned_agent_id\":3}', '::1', '2026-10-14 22:26:19'),
(6, 3, 'Abebe Tadesse (Senior Agent)', 'ADD_INQUIRY_NOTE', 'INQUIRY', 4, '{\"note_id\":3}', '::1', '2026-10-14 22:26:19'),
(7, 3, 'Abebe Tadesse (Senior Agent)', 'UPDATE_INQUIRY_STATUS', 'INQUIRY', 4, '{\"old_status\":\"NEW\",\"new_status\":\"CONTACTED\"}', '::1', '2026-10-14 22:26:19'),
(8, 5, 'Dawit Kebede', 'SUBMIT_INQUIRY', 'INQUIRY', 5, '{\"property\":\"Bole Residence - Block A - Floor 8 - Unit A-803 (3 Bedroom)\",\"price\":\"9000000.00\"}', '::1', '2026-10-19 22:13:01'),
(9, 1, 'Super Administrator', 'ASSIGN_AGENT', 'INQUIRY', 5, '{\"assigned_agent_id\":3}', '::1', '2026-10-19 22:13:01'),
(10, 3, 'Abebe Tadesse (Senior Agent)', 'ADD_INQUIRY_NOTE', 'INQUIRY', 5, '{\"note_id\":4}', '::1', '2026-10-19 22:13:02'),
(11, 3, 'Abebe Tadesse (Senior Agent)', 'UPDATE_INQUIRY_STATUS', 'INQUIRY', 5, '{\"old_status\":\"NEW\",\"new_status\":\"INTERESTED\"}', '::1', '2026-10-19 22:13:02'),
(12, 2, 'Yonas Alemu (Property Manager)', 'UPDATE_UNIT_PRICE', 'UNIT', 11, '{\"unit_number\":\"A-803\",\"old_price\":\"9000000.00\",\"new_price\":9150000}', '::1', '2026-10-19 22:13:02'),
(13, 8, 'hunde garoma', 'SUBMIT_INQUIRY', 'INQUIRY', 6, '{\"property\":\"Bole Residence - Block A - Floor 12 - Unit A-1201 (3 Bedroom)\",\"price\":\"15500000.00\"}', '::1', '2026-10-19 22:43:49'),
(14, 1, 'Super Administrator', 'UPDATE_USER_STATUS', 'USER', 8, '{\"new_status\":\"INACTIVE\"}', '::1', '2026-10-22 23:04:08'),
(15, 1, 'Super Administrator', 'UPDATE_USER_STATUS', 'USER', 8, '{\"new_status\":\"ACTIVE\"}', '::1', '2026-10-22 23:04:09'),
(16, 3, 'Abebe Tadesse (Senior Agent)', 'CLAIM_INQUIRY', 'INQUIRY', 6, '{\"claimed_by\":3,\"previous_agent\":null}', '::1', '2026-10-22 23:05:14'),
(17, 5, 'Dawit Kebede', 'SUBMIT_INQUIRY', 'INQUIRY', 7, '{\"property\":\"Bole Residence - Block A - Floor 8 - Unit A-801 (1 Bedroom)\",\"price\":\"5000000.00\"}', '::1', '2026-12-04 23:38:52'),
(18, 9, 'hunde customer1', 'SUBMIT_INQUIRY', 'INQUIRY', 8, '{\"property\":\"Bole Residence - Block A - Floor 1 - Unit A-101 (1 Bedroom)\",\"price\":\"4800000.00\"}', '::1', '2026-12-16 20:33:54'),
(19, 3, 'Abebe Tadesse (Senior Agent)', 'CLAIM_INQUIRY', 'INQUIRY', 3, '{\"claimed_by\":3,\"previous_agent\":null}', '::1', '2026-12-16 20:36:52'),
(20, 2, 'Yonas Alemu (Property Manager)', 'CREATE_UNIT', 'UNIT', 19, '{\"unit_number\":\"B-901\",\"price\":6000000,\"building_id\":2}', '::1', '2026-12-16 20:39:09');

-- --------------------------------------------------------

--
-- Table structure for table `buildings`
--

CREATE TABLE `buildings` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `total_floors` int(11) NOT NULL DEFAULT 1,
  `description` text DEFAULT NULL,
  `main_image` varchar(255) DEFAULT NULL,
  `status` enum('PLANNING','UNDER_CONSTRUCTION','COMPLETED') NOT NULL DEFAULT 'UNDER_CONSTRUCTION',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `buildings`
--

INSERT INTO `buildings` (`id`, `project_id`, `name`, `total_floors`, `description`, `main_image`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'Block A', 12, 'West wing luxury tower overlooking Bole boulevard', '/images/buildings/block-a.jpg', 'UNDER_CONSTRUCTION', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(2, 1, 'Block B', 10, 'Central tower with quiet courtyard orientation', '/images/buildings/block-b.jpg', 'UNDER_CONSTRUCTION', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(3, 1, 'Block C', 8, 'East residential block with spacious family configurations', '/images/buildings/block-c.jpg', 'PLANNING', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(4, 2, 'Tower 1', 14, 'Prime front tower with direct avenue frontage', '/images/buildings/cmc-tower-1.jpg', 'COMPLETED', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(5, 2, 'Tower 2', 12, 'Garden-facing residence tower', '/images/buildings/cmc-tower-2.jpg', 'COMPLETED', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(6, 3, 'Imperial Tower', 16, 'Diplomatic high-rise landmark', '/images/buildings/kazanchis-tower.jpg', 'PLANNING', '2026-10-12 23:17:20', '2026-10-12 23:17:20');

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `unit_id` int(11) DEFAULT NULL,
  `private_property_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `favorites`
--

INSERT INTO `favorites` (`id`, `user_id`, `unit_id`, `private_property_id`, `created_at`) VALUES
(1, 5, 11, NULL, '2026-10-12 23:17:22'),
(2, 5, NULL, 1, '2026-10-12 23:17:22'),
(3, 6, 2, NULL, '2026-10-12 23:17:22'),
(4, 6, 17, NULL, '2026-10-12 23:17:22');

-- --------------------------------------------------------

--
-- Table structure for table `floors`
--

CREATE TABLE `floors` (
  `id` int(11) NOT NULL,
  `building_id` int(11) NOT NULL,
  `floor_number` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `floors`
--

INSERT INTO `floors` (`id`, `building_id`, `floor_number`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Floor 1', 'Level 1 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(2, 1, 2, 'Floor 2', 'Level 2 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(3, 1, 3, 'Floor 3', 'Level 3 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(4, 1, 4, 'Floor 4', 'Level 4 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(5, 1, 5, 'Floor 5', 'Level 5 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(6, 1, 6, 'Floor 6', 'Level 6 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(7, 1, 7, 'Floor 7', 'Level 7 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(8, 1, 8, 'Floor 8', 'Level 8 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(9, 1, 9, 'Floor 9', 'Level 9 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(10, 1, 10, 'Floor 10', 'Level 10 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(11, 1, 11, 'Floor 11', 'Level 11 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(12, 1, 12, 'Floor 12', 'Level 12 residential floor of Block A', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(13, 2, 1, 'Floor 1', 'Level 1 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(14, 2, 2, 'Floor 2', 'Level 2 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(15, 2, 3, 'Floor 3', 'Level 3 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(16, 2, 4, 'Floor 4', 'Level 4 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(17, 2, 5, 'Floor 5', 'Level 5 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(18, 2, 6, 'Floor 6', 'Level 6 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(19, 2, 7, 'Floor 7', 'Level 7 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(20, 2, 8, 'Floor 8', 'Level 8 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(21, 2, 9, 'Floor 9', 'Level 9 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(22, 2, 10, 'Floor 10', 'Level 10 of Block B', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(23, 4, 1, 'Floor 1', 'Level 1 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(24, 4, 2, 'Floor 2', 'Level 2 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(25, 4, 3, 'Floor 3', 'Level 3 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(26, 4, 4, 'Floor 4', 'Level 4 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(27, 4, 5, 'Floor 5', 'Level 5 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(28, 4, 6, 'Floor 6', 'Level 6 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(29, 4, 7, 'Floor 7', 'Level 7 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(30, 4, 8, 'Floor 8', 'Level 8 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(31, 4, 9, 'Floor 9', 'Level 9 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(32, 4, 10, 'Floor 10', 'Level 10 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(33, 4, 11, 'Floor 11', 'Level 11 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(34, 4, 12, 'Floor 12', 'Level 12 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(35, 4, 13, 'Floor 13', 'Level 13 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(36, 4, 14, 'Floor 14', 'Level 14 of CMC Tower 1', '2026-10-12 23:17:20', '2026-10-12 23:17:20');

-- --------------------------------------------------------

--
-- Table structure for table `inquiries`
--

CREATE TABLE `inquiries` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `unit_id` int(11) DEFAULT NULL,
  `private_property_id` int(11) DEFAULT NULL,
  `customer_name` varchar(150) NOT NULL,
  `customer_email` varchar(150) NOT NULL,
  `customer_phone` varchar(50) NOT NULL,
  `message` text NOT NULL,
  `price_snapshot` decimal(15,2) NOT NULL,
  `currency_snapshot` varchar(10) NOT NULL DEFAULT 'ETB',
  `property_summary_snapshot` varchar(255) NOT NULL,
  `status` enum('NEW','CONTACTED','FOLLOW_UP','INTERESTED','NOT_INTERESTED','CLOSED') NOT NULL DEFAULT 'NEW',
  `assigned_agent_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inquiries`
--

INSERT INTO `inquiries` (`id`, `customer_id`, `unit_id`, `private_property_id`, `customer_name`, `customer_email`, `customer_phone`, `message`, `price_snapshot`, `currency_snapshot`, `property_summary_snapshot`, `status`, `assigned_agent_id`, `created_at`, `updated_at`) VALUES
(1, 5, 11, NULL, 'Dawit Kebede', 'customer1@gmail.com', '+251 922 111 222', 'Hello, I am interested in unit A-803 on Floor 8 of Bole Residence. Can you provide the construction milestone delivery schedule and payment structure?', 9000000.00, 'ETB', 'Bole Residence - Block A - Floor 8 - Unit A-803 (3 Bedroom)', 'FOLLOW_UP', 3, '2026-10-12 23:17:22', '2026-10-12 23:17:22'),
(2, 6, NULL, 1, 'Sara Mengistu', 'customer2@gmail.com', '+251 933 444 555', 'Inquiring regarding site viewing for the Luxury Diplomatic Villa in Old Airport. We are relocating back to Addis Ababa next month.', 38000000.00, 'ETB', 'Luxury Diplomatic Villa in Old Airport (5 Bedroom, 520m²)', 'CONTACTED', 4, '2026-10-12 23:17:22', '2026-10-12 23:17:22'),
(3, 5, 2, NULL, 'Dawit Kebede', 'customer1@gmail.com', '+251 922 111 222', 'Is unit A-102 still available for purchase with cash discount?', 7200000.00, 'ETB', 'Bole Residence - Block A - Floor 1 - Unit A-102 (2 Bedroom)', 'NEW', 3, '2026-10-12 23:17:22', '2026-12-16 20:36:52'),
(4, 5, 9, NULL, 'Dawit Kebede', 'customer1@gmail.com', '+251922111222', 'Interested in purchasing unit A-801 on cash basis. Please share payment milestone details.', 5000000.00, 'ETB', 'Bole Residence - Block A - Floor 8 - Unit A-801 (1 Bedroom)', 'CONTACTED', 3, '2026-10-14 22:26:19', '2026-10-14 22:26:19'),
(5, 5, 11, NULL, 'Dawit Kebede', 'customer1@gmail.com', '+251922111222', 'Please share the handover date and finish customization options for Unit A-803.', 9000000.00, 'ETB', 'Bole Residence - Block A - Floor 8 - Unit A-803 (3 Bedroom)', 'INTERESTED', 3, '2026-10-19 22:13:01', '2026-10-19 22:13:02'),
(6, 8, 13, NULL, 'hunde garoma', 'hundegaroma37@gmail.com', '+251966338027', 'Hello, I am interested in Unit A-1201 (3 Bedroom). Please provide more information regarding payment options, construction progress, and site inspection.', 15500000.00, 'ETB', 'Bole Residence - Block A - Floor 12 - Unit A-1201 (3 Bedroom)', 'NEW', 3, '2026-10-19 22:43:49', '2026-10-22 23:05:14'),
(7, 5, 9, NULL, 'Naol Bedada', 'naolbedada@gmail.com', '+251 988212121', 'Hello, I am interested in Unit A-801 (1 Bedroom). Please provide more information regarding payment options, construction progress, and site inspection.', 5000000.00, 'ETB', 'Bole Residence - Block A - Floor 8 - Unit A-801 (1 Bedroom)', 'NEW', 4, '2026-12-04 23:38:52', '2026-12-04 23:38:52'),
(8, 9, 1, NULL, 'hunde customer1', 'hundegaroma36@gmail.com', '0966775544', 'Hello, I am interested in Unit A-101 (1 Bedroom). Please provide more information regarding payment options, construction progress, and site inspection.', 4800000.00, 'ETB', 'Bole Residence - Block A - Floor 1 - Unit A-101 (1 Bedroom)', 'NEW', 4, '2026-12-16 20:33:54', '2026-12-16 20:33:54');

-- --------------------------------------------------------

--
-- Table structure for table `inquiry_notes`
--

CREATE TABLE `inquiry_notes` (
  `id` int(11) NOT NULL,
  `inquiry_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `note` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inquiry_notes`
--

INSERT INTO `inquiry_notes` (`id`, `inquiry_id`, `user_id`, `note`, `created_at`) VALUES
(1, 1, 3, 'Customer visited our sales gallery on Saturday. Requested a 3-stage installment plan breakdown. Waiting for developer finance approval.', '2026-10-12 23:17:22'),
(2, 2, 4, 'Spoke with client on WhatsApp. Scheduled on-site property tour for Tuesday 10:00 AM with her representative.', '2026-10-12 23:17:22'),
(3, 4, 3, 'Called client Dawit. Scheduled site inspection this Thursday at 2:00 PM.', '2026-10-14 22:26:19'),
(4, 5, 3, 'Called client Dawit. Confirmed on-site presentation for Unit A-803 on Saturday morning.', '2026-10-19 22:13:02'),
(5, 6, 3, 'Lead claimed by Sales Agent Abebe Tadesse (Senior Agent) (agent1@realestate.com).', '2026-10-22 23:05:14'),
(6, 3, 3, 'Lead claimed by Sales Agent Abebe Tadesse (Senior Agent) (agent1@realestate.com).', '2026-12-16 20:36:52');

-- --------------------------------------------------------

--
-- Table structure for table `private_properties`
--

CREATE TABLE `private_properties` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `property_type` enum('VILLA','LUXURY_VILLA','HOUSE','TOWNHOUSE') NOT NULL DEFAULT 'VILLA',
  `location` varchar(255) NOT NULL,
  `price` decimal(15,2) NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'ETB',
  `bedrooms` int(11) NOT NULL DEFAULT 3,
  `bathrooms` int(11) NOT NULL DEFAULT 2,
  `building_area_sqm` decimal(8,2) NOT NULL,
  `land_area_sqm` decimal(8,2) NOT NULL,
  `floors` int(11) NOT NULL DEFAULT 1,
  `parking_spaces` int(11) NOT NULL DEFAULT 1,
  `has_garden` tinyint(1) NOT NULL DEFAULT 1,
  `amenities` text DEFAULT NULL,
  `floor_plan_url` varchar(255) DEFAULT NULL,
  `status` enum('AVAILABLE','RESERVED','SOLD') NOT NULL DEFAULT 'AVAILABLE',
  `description` text DEFAULT NULL,
  `main_image` varchar(255) DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `private_properties`
--

INSERT INTO `private_properties` (`id`, `title`, `slug`, `property_type`, `location`, `price`, `currency`, `bedrooms`, `bathrooms`, `building_area_sqm`, `land_area_sqm`, `floors`, `parking_spaces`, `has_garden`, `amenities`, `floor_plan_url`, `status`, `description`, `main_image`, `latitude`, `longitude`, `created_at`, `updated_at`) VALUES
(1, 'Luxury Diplomatic Villa in Old Airport', 'luxury-diplomatic-villa-old-airport', 'LUXURY_VILLA', 'Old Airport, Near Golf Club, Addis Ababa', 38000000.00, 'ETB', 5, 4, 380.00, 520.00, 2, 3, 1, '[\"Private Landscaped Garden\",\"High Perimeter Electric Fence\",\"Service Quarter with Kitchen\",\"Guardhouse\",\"Solar Water Heating\",\"Three-Car Covered Parking\"]', '/images/floorplans/villa-old-airport-plan.jpg', 'AVAILABLE', 'Exquisite modern villa located in the prestigious Old Airport diplomatic quarter. Built on 520 m² of land with 380 m² built-up area across two floors. Features manicured landscaped gardens, spacious family salons, master retreat with walk-in closet and jacuzzi, external maid quarters, guardhouse, and advanced electric perimeter fence.', '/images/properties/villa-old-airport-main.jpg', NULL, NULL, '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(2, 'Modern Contemporary Villa in Bole Bulbula', 'modern-contemporary-villa-bole-bulbula', 'VILLA', 'Bole Bulbula, Mariam Sefer, Addis Ababa', 24500000.00, 'ETB', 4, 3, 290.00, 360.00, 2, 2, 1, '[\"Lawn Garden\",\"Balconies on all Bedrooms\",\"Water Tank & Booster Pump\",\"Contemporary Kitchen Island\",\"Intercom System\"]', '/images/floorplans/villa-bulbula-plan.jpg', 'AVAILABLE', 'Brand new architect-designed 4-bedroom villa featuring clean minimalist lines, high ceiling lounge, expansive windows, open-plan island kitchen, and private grass lawn.', '/images/properties/villa-bulbula-main.jpg', NULL, NULL, '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(3, 'Executive Townhouse in Sarbet', 'executive-townhouse-sarbet', 'TOWNHOUSE', 'Sarbet, Behind Canadian Embassy, Addis Ababa', 17200000.00, 'ETB', 3, 3, 215.00, 180.00, 3, 2, 0, '[\"Rooftop Sunset Terrace\",\"Gated Compound\",\"Secure Double Garage\",\"European Bathrooms\"]', '/images/floorplans/townhouse-sarbet-plan.jpg', 'RESERVED', 'Chic 3-level townhouse with private rooftop terrace overlooking Sarbet and Mekanisa hills. Located in a secure closed compound with 24-hour guard service.', '/images/properties/townhouse-sarbet-main.jpg', NULL, NULL, '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(4, 'Grand Hillside Estate in Summit', 'grand-hillside-estate-summit', 'LUXURY_VILLA', 'Summit, Gated Hillside, Addis Ababa', 45000000.00, 'ETB', 6, 5, 480.00, 650.00, 3, 4, 1, '[\"650m² Land Estate\",\"Steam & Sauna Room\",\"Wine Cellar / Store\",\"4-Car Driveway\",\"CCTV Automation\"]', '/images/floorplans/villa-summit-plan.jpg', 'SOLD', 'Masterpiece 6-bedroom hillside villa with 650 m² grounds. Includes infinity edge view balcony, steam and sauna suites, chef kitchen, and private driveway.', '/images/properties/estate-summit-main.jpg', NULL, NULL, '2026-10-12 23:17:22', '2026-10-12 23:17:22');

-- --------------------------------------------------------

--
-- Table structure for table `private_property_images`
--

CREATE TABLE `private_property_images` (
  `id` int(11) NOT NULL,
  `property_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `private_property_images`
--

INSERT INTO `private_property_images` (`id`, `property_id`, `image_url`, `is_primary`, `sort_order`, `created_at`) VALUES
(1, 1, '/images/properties/villa-exterior.jpg', 1, 0, '2026-10-12 23:17:21'),
(2, 1, '/images/properties/villa-living.jpg', 0, 1, '2026-10-12 23:17:21'),
(3, 1, '/images/properties/villa-kitchen.jpg', 0, 2, '2026-10-12 23:17:21'),
(4, 1, '/images/properties/villa-garden.jpg', 0, 3, '2026-10-12 23:17:21'),
(5, 2, '/images/properties/villa-exterior.jpg', 1, 0, '2026-10-12 23:17:21'),
(6, 2, '/images/properties/villa-living.jpg', 0, 1, '2026-10-12 23:17:21'),
(7, 2, '/images/properties/villa-kitchen.jpg', 0, 2, '2026-10-12 23:17:21'),
(8, 2, '/images/properties/villa-garden.jpg', 0, 3, '2026-10-12 23:17:21'),
(9, 3, '/images/properties/villa-exterior.jpg', 1, 0, '2026-10-12 23:17:22'),
(10, 3, '/images/properties/villa-living.jpg', 0, 1, '2026-10-12 23:17:22'),
(11, 3, '/images/properties/villa-kitchen.jpg', 0, 2, '2026-10-12 23:17:22'),
(12, 3, '/images/properties/villa-garden.jpg', 0, 3, '2026-10-12 23:17:22'),
(13, 4, '/images/properties/villa-exterior.jpg', 1, 0, '2026-10-12 23:17:22'),
(14, 4, '/images/properties/villa-living.jpg', 0, 1, '2026-10-12 23:17:22'),
(15, 4, '/images/properties/villa-kitchen.jpg', 0, 2, '2026-10-12 23:17:22'),
(16, 4, '/images/properties/villa-garden.jpg', 0, 3, '2026-10-12 23:17:22');

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `location` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `main_image` varchar(255) DEFAULT NULL,
  `status` enum('PLANNING','UNDER_CONSTRUCTION','READY','COMPLETED') NOT NULL DEFAULT 'UNDER_CONSTRUCTION',
  `total_buildings` int(11) NOT NULL DEFAULT 1,
  `amenities` text DEFAULT NULL,
  `nearby_locations` text DEFAULT NULL,
  `starting_price` decimal(15,2) NOT NULL DEFAULT 0.00,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `projects`
--

INSERT INTO `projects` (`id`, `name`, `slug`, `location`, `description`, `main_image`, `status`, `total_buildings`, `amenities`, `nearby_locations`, `starting_price`, `latitude`, `longitude`, `created_at`, `updated_at`) VALUES
(1, 'Bole Residence', 'bole-residence', 'Bole, Ring Road, Addis Ababa', 'Luxury high-rise residential complex located in the vibrant heart of Bole. Featuring state-of-the-art building infrastructure, modern elevators, secured underground parking, and breathtaking city skyline panoramas.', '/images/projects/bole-residence-main.jpg', 'UNDER_CONSTRUCTION', 3, '[\"24/7 Standby Generator\",\"High-Speed Elevators\",\"Underground Parking\",\"Gym & Fitness Center\",\"Children Playground\",\"Fire Detection System\",\"Water Reservoir\"]', 'Bole Airport (5 min), Edna Mall, Medhanialem Cathedral, Atlas Hotels', 4800000.00, 8.99520000, 38.78910000, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(2, 'CMC Heights', 'cmc-heights', 'CMC, Near Ayat Roundabout, Addis Ababa', 'Family-centered urban community with lush landscaped gardens, peaceful community courts, and convenient direct access to the Light Rail Transit.', '/images/projects/cmc-heights-main.jpg', 'READY', 2, '[\"Gated Compound\",\"On-site Commercial Mall\",\"CCTV Security\",\"Dedicated Parking\",\"Central Courtyard\",\"Solar Backed Common Lighting\"]', 'LRT Station, St. Michael Church, CMC Commercial Strip, International Schools', 5200000.00, 9.02230000, 38.85040000, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(3, 'Kazanchis Royal Towers', 'kazanchis-royal-towers', 'Kazanchis, UNECA Avenue, Addis Ababa', 'Elite diplomatic apartments overlooking the UNECA and palace grounds. Designed for international executives, diplomats, and investors seeking unmatched sophistication.', '/images/projects/kazanchis-royal-main.jpg', 'PLANNING', 1, '[\"24-Hour Concierge\",\"Infinity Rooftop Pool\",\"Diplomatic Security Standards\",\"Smart Home Integration\",\"Executive Boardroom\",\"Spa & Wellness Center\"]', 'UNECA Headquarters, Inter Luxury Hotel, Radisson Blu, National Palace', 7800000.00, 9.01800000, 38.76350000, '2026-10-12 23:17:20', '2026-10-12 23:17:20');

-- --------------------------------------------------------

--
-- Table structure for table `project_images`
--

CREATE TABLE `project_images` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `caption` varchar(255) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `settings`
--

INSERT INTO `settings` (`id`, `setting_key`, `setting_value`, `description`, `updated_at`) VALUES
(1, 'company_name', 'Apex Real Estate Developments', 'Registered company name', '2026-10-12 23:17:19'),
(2, 'company_currency', 'ETB', 'Primary operating currency code', '2026-10-12 23:17:19'),
(3, 'currency_symbol', 'ETB', 'Currency display symbol', '2026-10-12 23:17:19'),
(4, 'contact_email', 'sales@apexrealestate.com', 'Primary contact email', '2026-10-12 23:17:19'),
(5, 'contact_phone', '+251 911 234 567', 'Official sales phone number', '2026-10-12 23:17:19'),
(6, 'company_address', 'Bole Road, Mega Center 6th Floor, Addis Ababa, Ethiopia', 'Headquarters address', '2026-10-12 23:17:19'),
(7, 'working_hours', 'Monday - Saturday: 8:30 AM - 5:30 PM', 'Office operating hours', '2026-10-12 23:17:19');

-- --------------------------------------------------------

--
-- Table structure for table `units`
--

CREATE TABLE `units` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `building_id` int(11) NOT NULL,
  `floor_id` int(11) NOT NULL,
  `unit_number` varchar(50) NOT NULL,
  `property_type` varchar(50) NOT NULL DEFAULT 'APARTMENT',
  `bedrooms` int(11) NOT NULL DEFAULT 1,
  `bathrooms` int(11) NOT NULL DEFAULT 1,
  `area_sqm` decimal(8,2) NOT NULL,
  `price` decimal(15,2) NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'ETB',
  `status` enum('AVAILABLE','RESERVED','SOLD') NOT NULL DEFAULT 'AVAILABLE',
  `description` text DEFAULT NULL,
  `features` text DEFAULT NULL,
  `floor_plan_url` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `units`
--

INSERT INTO `units` (`id`, `project_id`, `building_id`, `floor_id`, `unit_number`, `property_type`, `bedrooms`, `bathrooms`, `area_sqm`, `price`, `currency`, `status`, `description`, `features`, `floor_plan_url`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 1, 'A-101', 'APARTMENT', 1, 1, 68.00, 4800000.00, 'ETB', 'AVAILABLE', 'Cozy 1-bedroom apartment on the 1st floor with quiet courtyard view.', '[\"Balcony\",\"Open Kitchen\",\"Built-in Wardrobe\"]', '/images/floorplans/plan-1bed-68.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(2, 1, 1, 1, 'A-102', 'APARTMENT', 2, 2, 102.00, 7200000.00, 'ETB', 'AVAILABLE', 'Spacious 2-bedroom home featuring master en-suite and dual balconies.', '[\"Master En-suite\",\"Two Balconies\",\"Storage Room\"]', '/images/floorplans/plan-2bed-102.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(3, 1, 1, 1, 'A-103', 'APARTMENT', 3, 2, 138.00, 9400000.00, 'ETB', 'SOLD', '3-bedroom corner unit with abundant natural light and dedicated laundry space.', '[\"Corner Unit\",\"Laundry Room\",\"Fitted Cabinets\"]', '/images/floorplans/plan-3bed-138.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(4, 1, 1, 2, 'A-201', 'APARTMENT', 1, 1, 70.00, 4950000.00, 'ETB', 'AVAILABLE', 'Modern 1-bedroom flat with elevated greenery aspect.', '[\"Balcony\",\"Breakfast Bar\",\"High Ceiling\"]', '/images/floorplans/plan-1bed-68.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(5, 1, 1, 2, 'A-202', 'APARTMENT', 2, 2, 105.00, 7400000.00, 'ETB', 'RESERVED', 'Generously proportioned 2-bedroom with separate dining alcove.', '[\"Dining Nook\",\"Master Walk-in Closet\",\"Balcony\"]', '/images/floorplans/plan-2bed-102.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(6, 1, 1, 2, 'A-203', 'APARTMENT', 3, 2, 140.00, 9650000.00, 'ETB', 'AVAILABLE', '3-bedroom residence with sunrise orientation and premium flooring.', '[\"Sunrise Orientation\",\"Hardwood Finishes\",\"Double Vanities\"]', '/images/floorplans/plan-3bed-138.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(7, 1, 1, 7, 'A-701', 'APARTMENT', 2, 2, 110.00, 7900000.00, 'ETB', 'RESERVED', 'Mid-tower 2-bedroom residence with unobstructed city sunset view.', '[\"Sunset View\",\"Smart Thermostat\",\"Granite Countertops\"]', '/images/floorplans/plan-2bed-102.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(8, 1, 1, 7, 'A-702', 'APARTMENT', 3, 2, 142.00, 10200000.00, 'ETB', 'RESERVED', '3-bedroom corner suite on Floor 7 with panoramic city view.', '[\"Corner View\",\"Dual Balconies\",\"Custom Millwork\"]', '/images/floorplans/plan-3bed-138.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(9, 1, 1, 8, 'A-801', 'APARTMENT', 1, 1, 85.00, 5000000.00, 'ETB', 'AVAILABLE', 'Large 1-bedroom executive suite on Floor 8 with open layout and designer bathroom.', '[\"Floor 8 View\",\"Spacious 85m²\",\"Designer Bathroom\",\"Large Balcony\"]', '/images/floorplans/plan-1bed-85.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(10, 1, 1, 8, 'A-802', 'APARTMENT', 2, 2, 110.00, 7000000.00, 'ETB', 'SOLD', 'Floor 8 premium 2-bedroom with floor-to-ceiling glass windows. Sold to private investor.', '[\"Floor 8 Elevation\",\"Panoramic Glazing\",\"En-suite Master\"]', '/images/floorplans/plan-2bed-110.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(11, 1, 1, 8, 'A-803', 'APARTMENT', 3, 2, 135.00, 9150000.00, 'ETB', 'AVAILABLE', 'Signature 3-bedroom apartment on the 8th floor of Block A. Features high elevation views, expansive open-plan lounge, master bedroom with private balcony, and European fitted kitchen.', '[\"Prime 8th Floor View\",\"Master Suite with Balcony\",\"Imported Kitchen Fixtures\",\"Expansive 135m²\"]', '/images/floorplans/plan-3bed-135.jpg', '2026-10-12 23:17:21', '2026-10-19 22:13:02'),
(12, 1, 1, 8, 'A-804', 'APARTMENT', 1, 1, 75.00, 5200000.00, 'ETB', 'RESERVED', 'Quiet 1-bedroom apartment with morning sun orientation on Floor 8.', '[\"Quiet Orientation\",\"Morning Sun\",\"Fitted Wardrobe\"]', '/images/floorplans/plan-1bed-68.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(13, 1, 1, 12, 'A-1201', 'APARTMENT', 3, 3, 195.00, 15500000.00, 'ETB', 'AVAILABLE', 'Penthouse level 3-bedroom residence with private terrace and 270-degree panorama.', '[\"Rooftop Terrace\",\"Penthouse Elevation\",\"Private Elevator Access\",\"Jacuzzi Ready\"]', '/images/floorplans/plan-penthouse-195.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(14, 1, 1, 12, 'A-1202', 'APARTMENT', 4, 4, 240.00, 19800000.00, 'ETB', 'SOLD', 'Grand Penthouse occupying half of the 12th floor with double living rooms and sky terrace.', '[\"Grand Penthouse\",\"Double Living Room\",\"Sky Terrace\",\"Private Foyer\"]', '/images/floorplans/plan-penthouse-240.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(15, 2, 4, 23, 'T1-101', 'APARTMENT', 2, 2, 95.00, 5200000.00, 'ETB', 'AVAILABLE', 'Ground elevation 2-bedroom with direct garden patio access.', '[\"Private Garden Access\",\"Modern Tiles\",\"Security Grilles\"]', '/images/floorplans/plan-2bed-102.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(16, 2, 4, 26, 'T1-401', 'APARTMENT', 3, 2, 132.00, 7100000.00, 'ETB', 'RESERVED', '4th floor family residence overlooking CMC central fountain and courtyard.', '[\"Courtyard View\",\"Dedicated Storage\",\"Wide Living Room\"]', '/images/floorplans/plan-3bed-135.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(17, 2, 4, 30, 'T1-801', 'APARTMENT', 3, 2, 140.00, 7800000.00, 'ETB', 'AVAILABLE', 'High-floor 3-bedroom apartment with magnificent mountain backdrop view.', '[\"Mountain View\",\"Floor 8\",\"Master En-suite\",\"Spacious Balcony\"]', '/images/floorplans/plan-3bed-135.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(18, 2, 4, 36, 'T1-1401', 'APARTMENT', 4, 3, 215.00, 13200000.00, 'ETB', 'AVAILABLE', 'Top floor 14th level luxury penthouse with breathtaking panoramic vistas.', '[\"Top Floor 14\",\"Terrace Balcony\",\"4 Bedrooms\",\"High Ceilings\"]', '/images/floorplans/plan-penthouse-195.jpg', '2026-10-12 23:17:21', '2026-10-12 23:17:21'),
(19, 1, 2, 13, 'B-901', 'APARTMENT', 2, 2, 100.00, 6000000.00, 'ETB', 'AVAILABLE', NULL, NULL, NULL, '2026-12-16 20:39:09', '2026-12-16 20:39:09');

-- --------------------------------------------------------

--
-- Table structure for table `unit_images`
--

CREATE TABLE `unit_images` (
  `id` int(11) NOT NULL,
  `unit_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `caption` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `unit_images`
--

INSERT INTO `unit_images` (`id`, `unit_id`, `image_url`, `is_primary`, `sort_order`, `caption`, `created_at`) VALUES
(1, 1, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(2, 1, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(3, 1, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(4, 1, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(5, 1, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(6, 2, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(7, 2, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(8, 2, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(9, 2, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(10, 2, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(11, 3, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(12, 3, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(13, 3, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(14, 3, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(15, 3, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(16, 4, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(17, 4, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(18, 4, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(19, 4, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(20, 4, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(21, 5, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(22, 5, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(23, 5, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(24, 5, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(25, 5, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(26, 6, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(27, 6, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(28, 6, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(29, 6, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(30, 6, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(31, 7, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(32, 7, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(33, 7, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(34, 7, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(35, 7, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(36, 8, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(37, 8, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(38, 8, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(39, 8, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(40, 8, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(41, 9, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(42, 9, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(43, 9, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(44, 9, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(45, 9, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(46, 10, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(47, 10, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(48, 10, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(49, 10, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(50, 10, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(51, 11, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(52, 11, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(53, 11, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(54, 11, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(55, 11, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(56, 12, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(57, 12, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(58, 12, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(59, 12, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(60, 12, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(61, 13, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(62, 13, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(63, 13, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(64, 13, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(65, 13, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(66, 14, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(67, 14, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(68, 14, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(69, 14, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(70, 14, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(71, 15, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(72, 15, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(73, 15, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(74, 15, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(75, 15, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(76, 16, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(77, 16, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(78, 16, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(79, 16, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(80, 16, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(81, 17, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(82, 17, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(83, 17, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(84, 17, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(85, 17, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21'),
(86, 18, '/images/units/living-room-modern.jpg', 1, 0, 'Spacious Living & Dining Area', '2026-10-12 23:17:21'),
(87, 18, '/images/units/bedroom-master.jpg', 0, 1, 'Master Bedroom with Balcony Access', '2026-10-12 23:17:21'),
(88, 18, '/images/units/kitchen-fitted.jpg', 0, 2, 'European Fitted Kitchen', '2026-10-12 23:17:21'),
(89, 18, '/images/units/bathroom-modern.jpg', 0, 3, 'Contemporary Bathroom Finishes', '2026-10-12 23:17:21'),
(90, 18, '/images/units/balcony-city-view.jpg', 0, 4, 'Panoramic City Balcony View', '2026-10-12 23:17:21');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('CUSTOMER','AGENT','PROPERTY_MANAGER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  `status` enum('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  `avatar_url` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `password_hash`, `role`, `status`, `avatar_url`, `created_at`, `updated_at`) VALUES
(1, 'Super Administrator', 'admin@realestate.com', '+251 911 000 001', '$2a$10$F/GNQpQdZMCJ3VfclTJf5.KZhaoWiaunplbnuXlOqcPbY/hCh6OW.', 'ADMIN', 'ACTIVE', NULL, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(2, 'Yonas Alemu (Property Manager)', 'manager@realestate.com', '+251 911 000 002', '$2a$10$Hvw.Vo4mlo4qlNhRb1vRD.YsQVFwyadaxttQcNxYExwiJiM7MR4R2', 'PROPERTY_MANAGER', 'ACTIVE', NULL, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(3, 'Abebe Tadesse (Senior Agent)', 'agent1@realestate.com', '+251 911 000 003', '$2a$10$nphE/a.aWMZLdL6MBBcP.u4oeEBpfg7QHgGZyIih0j8CdEWYzro5O', 'AGENT', 'ACTIVE', NULL, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(4, 'Bethlehem Haile (Sales Agent)', 'agent2@realestate.com', '+251 911 000 004', '$2a$10$nphE/a.aWMZLdL6MBBcP.u4oeEBpfg7QHgGZyIih0j8CdEWYzro5O', 'AGENT', 'ACTIVE', NULL, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(5, 'Dawit Kebede', 'customer1@gmail.com', '+251 922 111 222', '$2a$10$2Vm.qB6/vR2eFreIDQDtUO/I3BHH.TBOIq4yI9rSxH5.Rc6M/ko06', 'CUSTOMER', 'ACTIVE', NULL, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(6, 'Sara Mengistu', 'customer2@gmail.com', '+251 933 444 555', '$2a$10$2Vm.qB6/vR2eFreIDQDtUO/I3BHH.TBOIq4yI9rSxH5.Rc6M/ko06', 'CUSTOMER', 'ACTIVE', NULL, '2026-10-12 23:17:20', '2026-10-12 23:17:20'),
(7, 'New Tester', 'newtester@gmail.com', '+251911999888', '$2a$10$XU0XQ.StGcTGwCTGTetIZOeraXDqHDIv.hkimxYGg1D/ZdDrxv3uK', 'CUSTOMER', 'ACTIVE', NULL, '2026-10-12 23:21:54', '2026-10-12 23:21:54'),
(8, 'hunde garoma', 'hundegaroma37@gmail.com', '+251966338027', '$2a$10$MlKVQyL9ZZmyiuNLjoFwnOmH1ipk6mkPVTRyAXAvcL8yHoh8ru9WK', 'CUSTOMER', 'ACTIVE', NULL, '2026-10-19 22:40:25', '2026-10-22 23:04:09'),
(9, 'hunde customer1', 'hundegaroma36@gmail.com', '0966775544', '$2a$10$bBrWcU2PSK6LuLR//rBLAOweTPHCEOfKYkmUZRm.h5FUyl0.g3Z8m', 'CUSTOMER', 'ACTIVE', NULL, '2026-12-16 20:28:56', '2026-12-16 20:28:56');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_activity_logs_created` (`created_at`),
  ADD KEY `idx_activity_logs_user` (`user_id`);

--
-- Indexes for table `buildings`
--
ALTER TABLE `buildings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_buildings_project` (`project_id`);

--
-- Indexes for table `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_fav_user_unit` (`user_id`,`unit_id`),
  ADD UNIQUE KEY `uk_fav_user_prop` (`user_id`,`private_property_id`),
  ADD KEY `unit_id` (`unit_id`),
  ADD KEY `private_property_id` (`private_property_id`),
  ADD KEY `idx_fav_user` (`user_id`);

--
-- Indexes for table `floors`
--
ALTER TABLE `floors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_building_floor` (`building_id`,`floor_number`),
  ADD KEY `idx_floors_building` (`building_id`);

--
-- Indexes for table `inquiries`
--
ALTER TABLE `inquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `unit_id` (`unit_id`),
  ADD KEY `private_property_id` (`private_property_id`),
  ADD KEY `idx_inquiries_status` (`status`),
  ADD KEY `idx_inquiries_customer` (`customer_id`),
  ADD KEY `idx_inquiries_agent` (`assigned_agent_id`);

--
-- Indexes for table `inquiry_notes`
--
ALTER TABLE `inquiry_notes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_inq_notes_inquiry` (`inquiry_id`);

--
-- Indexes for table `private_properties`
--
ALTER TABLE `private_properties`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_priv_prop_status` (`status`),
  ADD KEY `idx_priv_prop_type` (`property_type`),
  ADD KEY `idx_priv_prop_price` (`price`),
  ADD KEY `idx_priv_prop_slug` (`slug`);

--
-- Indexes for table `private_property_images`
--
ALTER TABLE `private_property_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_prop_images_property` (`property_id`);

--
-- Indexes for table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_projects_status` (`status`),
  ADD KEY `idx_projects_slug` (`slug`);

--
-- Indexes for table `project_images`
--
ALTER TABLE `project_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `project_id` (`project_id`);

--
-- Indexes for table `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

--
-- Indexes for table `units`
--
ALTER TABLE `units`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_building_unit` (`building_id`,`unit_number`),
  ADD KEY `idx_units_status` (`status`),
  ADD KEY `idx_units_bedrooms` (`bedrooms`),
  ADD KEY `idx_units_price` (`price`),
  ADD KEY `idx_units_floor` (`floor_id`),
  ADD KEY `idx_units_building` (`building_id`),
  ADD KEY `idx_units_project` (`project_id`);

--
-- Indexes for table `unit_images`
--
ALTER TABLE `unit_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_unit_images_unit` (`unit_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `buildings`
--
ALTER TABLE `buildings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `floors`
--
ALTER TABLE `floors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `inquiries`
--
ALTER TABLE `inquiries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `inquiry_notes`
--
ALTER TABLE `inquiry_notes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `private_properties`
--
ALTER TABLE `private_properties`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `private_property_images`
--
ALTER TABLE `private_property_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `project_images`
--
ALTER TABLE `project_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `settings`
--
ALTER TABLE `settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `units`
--
ALTER TABLE `units`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `unit_images`
--
ALTER TABLE `unit_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=91;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `buildings`
--
ALTER TABLE `buildings`
  ADD CONSTRAINT `buildings_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`unit_id`) REFERENCES `units` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `favorites_ibfk_3` FOREIGN KEY (`private_property_id`) REFERENCES `private_properties` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `floors`
--
ALTER TABLE `floors`
  ADD CONSTRAINT `floors_ibfk_1` FOREIGN KEY (`building_id`) REFERENCES `buildings` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `inquiries`
--
ALTER TABLE `inquiries`
  ADD CONSTRAINT `inquiries_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `inquiries_ibfk_2` FOREIGN KEY (`unit_id`) REFERENCES `units` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `inquiries_ibfk_3` FOREIGN KEY (`private_property_id`) REFERENCES `private_properties` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `inquiries_ibfk_4` FOREIGN KEY (`assigned_agent_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `inquiry_notes`
--
ALTER TABLE `inquiry_notes`
  ADD CONSTRAINT `inquiry_notes_ibfk_1` FOREIGN KEY (`inquiry_id`) REFERENCES `inquiries` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `inquiry_notes_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `private_property_images`
--
ALTER TABLE `private_property_images`
  ADD CONSTRAINT `private_property_images_ibfk_1` FOREIGN KEY (`property_id`) REFERENCES `private_properties` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `project_images`
--
ALTER TABLE `project_images`
  ADD CONSTRAINT `project_images_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `units`
--
ALTER TABLE `units`
  ADD CONSTRAINT `units_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `units_ibfk_2` FOREIGN KEY (`building_id`) REFERENCES `buildings` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `units_ibfk_3` FOREIGN KEY (`floor_id`) REFERENCES `floors` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `unit_images`
--
ALTER TABLE `unit_images`
  ADD CONSTRAINT `unit_images_ibfk_1` FOREIGN KEY (`unit_id`) REFERENCES `units` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
