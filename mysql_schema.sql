SET FOREIGN_KEY_CHECKS = 0; -- Tạm thời tắt kiểm tra khóa ngoại để xóa bảng dễ dàng

-- 0. Xóa các bảng cũ nếu đã tồn tại (xóa từ bảng con đến bảng cha)
DROP TABLE IF EXISTS `notification`;
DROP TABLE IF EXISTS `experiment`;
DROP TABLE IF EXISTS `project`;
DROP TABLE IF EXISTS `user`;

SET FOREIGN_KEY_CHECKS = 1; -- Bật lại kiểm tra khóa ngoại

-- 1. Tạo bảng User
CREATE TABLE `user` (
    `id` VARCHAR(36) NOT NULL,
    `username` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `role` VARCHAR(50) DEFAULT 'user',
    `display_name` VARCHAR(255),
    `first_name` VARCHAR(100),
    `last_name` VARCHAR(100),
    `gender` VARCHAR(50),
    `date_of_birth` DATE,
    `city` VARCHAR(100),
    `institution` VARCHAR(255),
    `bio` TEXT,
    `avatar_url` VARCHAR(255),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `last_login_at` DATETIME,
    `is_active` BOOLEAN DEFAULT TRUE,
    `stats` JSON,
    PRIMARY KEY (`id`),
    UNIQUE INDEX `ix_user_username` (`username`),
    UNIQUE INDEX `ix_user_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Tạo bảng Project
CREATE TABLE `project` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `task_id` VARCHAR(100),
    `model_id` VARCHAR(100),
    `status` VARCHAR(50) DEFAULT 'Bản nháp',
    `is_public` BOOLEAN DEFAULT FALSE,
    `nodes` INTEGER DEFAULT 0,
    `edges` INTEGER DEFAULT 0,
    `features` INTEGER DEFAULT 0,
    `classes` INTEGER DEFAULT 0,
    `accuracy` FLOAT,
    `loss` FLOAT,
    `f1_score` FLOAT,
    `training_time` VARCHAR(50),
    `epochs` INTEGER,
    `learning_rate` FLOAT,
    `hidden_dim` INTEGER,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `completed_at` DATETIME,
    `tags` JSON,
    `stars` INTEGER DEFAULT 0,
    `downloads` INTEGER DEFAULT 0,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_project_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Tạo bảng Experiment
CREATE TABLE `experiment` (
    `id` VARCHAR(36) NOT NULL,
    `project_id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `model_id` VARCHAR(100) NOT NULL,
    `task_id` VARCHAR(100) NOT NULL,
    `hyperparameters` JSON,
    `accuracy` FLOAT,
    `loss` FLOAT,
    `f1_score` FLOAT,
    `precision` FLOAT, -- Lưu ý: Nếu vẫn lỗi, hãy bọc bằng dấu backtick như `precision`
    `recall` FLOAT,
    `epochs` INTEGER,
    `training_time` VARCHAR(50),
    `status` VARCHAR(50) DEFAULT 'pending',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `completed_at` DATETIME,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_exp_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_exp_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Tạo bảng Notification
CREATE TABLE `notification` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `full_content` TEXT,
    `related_project_id` VARCHAR(36),
    `related_experiment_id` VARCHAR(36),
    `is_read` BOOLEAN DEFAULT FALSE,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_note_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_note_project` FOREIGN KEY (`related_project_id`) REFERENCES `project` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_note_exp` FOREIGN KEY (`related_experiment_id`) REFERENCES `experiment` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;