CREATE TABLE Properties (
id INT IDENTITY(1,1) PRIMARY KEY,
city NVARCHAR(30) NOT NULL,
street NVARCHAR(50) NOT NULL,
house_number NVARCHAR(6),
total_floors INT,
open_view BIT,
number_of_rooms INT NOT NULL,
property_size INT NOT NULL,
price DECIMAL(18,2) NOT NULL,
photos_and_videos NVARCHAR(255),
date_up_to_sale date 
);

CREATE TABLE air_directions(
id INT IDENTITY(1,1) PRIMARY KEY,
direction NVARCHAR(20) NOT NULL,
CONSTRAINT CHK_Direction CHECK (direction IN (N'צפון',N'דרום',N'מזרח',N'מערב'))
);

CREATE TABLE Properties_AirDirections (
    property_id INT NOT NULL,
    direction_id INT NOT NULL,
    PRIMARY KEY (property_id, direction_id),
    FOREIGN KEY (property_id) REFERENCES Properties(id),
    FOREIGN KEY (direction_id) REFERENCES air_directions(id)
);

CREATE TABLE PropertyFeatures (
    FeatureId INT IDENTITY(1,1) PRIMARY KEY,
    FeatureName NVARCHAR(50) NOT NULL 
);

 CREATE TABLE Property_PropertyFeatures (
    PropertyId INT,
    FeatureId INT,
    PRIMARY KEY (PropertyId, FeatureId),
    FOREIGN KEY (PropertyId) REFERENCES Properties(id),
    FOREIGN KEY (FeatureId) REFERENCES PropertyFeatures(FeatureId)
);

CREATE TABLE  property_type (
    PropertyTypeId INT IDENTITY(1,1) PRIMARY KEY,
    TypeName NVARCHAR(100) NOT NULL
);

CREATE TABLE Property_PropertyTypes (
    PropertyId INT,
    PropertyTypeId INT,
    PRIMARY KEY (PropertyId,PropertyTypeId),
    FOREIGN KEY (PropertyId) REFERENCES Properties(id),
    FOREIGN KEY (PropertyTypeId) REFERENCES property_type(PropertyTypeId)
);

CREATE TABLE property_status (
    StatusId INT IDENTITY(1,1) PRIMARY KEY,
    StatusName NVARCHAR(50) NOT NULL 
 );

 CREATE TABLE Property_property_status (
    PropertyId INT,
    PropertyStatusId INT,
    PRIMARY KEY (PropertyId,PropertyStatusId),
    FOREIGN KEY (PropertyId) REFERENCES Properties(id),
    FOREIGN KEY (PropertyStatusId) REFERENCES property_status(StatusId)
);

CREATE TABLE Brokers ( 
idBroker INT IDENTITY(1,1) PRIMARY KEY,
name NVARCHAR(30) NOT NULL,
phoneNumber NVARCHAR(13) NOT NULL,
email NVARCHAR(30) NOT NULL,
NumberOfSales INT,
BrokeragePercentages DECIMAL(18,2) NOT NULL 
);


CREATE TABLE Brokers_Apartment(
broker_id INT NOT NULL,
apartment_id INT NOT NULL,
PRIMARY KEY (broker_id, apartment_id),
FOREIGN KEY(broker_id) REFERENCES Brokers(idBroker),
FOREIGN KEY (apartment_id) REFERENCES Properties(id)
);

CREATE PROCEDURE GetAllAirDirections
AS
BEGIN
    SELECT id, direction FROM air_directions;
END;
GO

CREATE PROCEDURE GetAllPropertyTypes
AS
BEGIN
    SELECT PropertyTypeId, TypeName FROM property_type;
END;
GO

CREATE PROCEDURE GetAllPropertyStatuses
AS
BEGIN
    SELECT StatusId, StatusName FROM property_status;
END;
GO

CREATE PROCEDURE GetAllFeatures
AS
BEGIN
    SELECT FeatureId, FeatureName FROM PropertyFeatures;
END;
GO

CREATE PROCEDURE GetAllPropertyStatus
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        StatusId,
        StatusName
    FROM property_status;
END;
GO

ALTER PROCEDURE GetAllProperties
AS
BEGIN
    SELECT
        p.id AS PropertyID,
        p.city,
        p.street,
        p.house_number,
        p.total_floors,
        p.open_view,
        p.number_of_rooms,
        p.property_size,
        p.price,
        p.photos_and_videos,
        p.date_up_to_sale,
        pt.TypeName AS PropertyType,
        ps.StatusName AS PropertyStatus,
        ad.direction AS AirDirection,
        STRING_AGG(pf.FeatureName, ', ') AS Features,
        -- הנתונים של המתווך:
        b.name AS BrokerName,
        b.phoneNumber AS BrokerPhone
    FROM Properties p
    LEFT JOIN Property_PropertyTypes ppt ON p.id = ppt.PropertyId
    LEFT JOIN property_type pt ON ppt.PropertyTypeId = pt.PropertyTypeId
    LEFT JOIN Property_property_status pps ON p.id = pps.PropertyId
    LEFT JOIN property_status ps ON pps.PropertyStatusId = ps.StatusId
    LEFT JOIN Properties_AirDirections pad ON p.id = pad.property_id
    LEFT JOIN air_directions ad ON pad.direction_id = ad.id
    LEFT JOIN Property_PropertyFeatures ppf ON p.id = ppf.PropertyId
    LEFT JOIN PropertyFeatures pf ON ppf.FeatureId = pf.FeatureId
    LEFT JOIN Brokers_Apartment ba ON p.id = ba.apartment_id
    LEFT JOIN Brokers b ON ba.broker_id = b.idBroker
    GROUP BY
        p.id, p.city, p.street, p.house_number, p.total_floors,
        p.open_view, p.number_of_rooms, p.property_size, p.price,
        p.photos_and_videos, p.date_up_to_sale, pt.TypeName, ps.StatusName, ad.direction,
        b.name, b.phoneNumber
    ORDER BY p.id DESC;
END;

CREATE OR ALTER PROCEDURE UpdatePropertyFull
    @PropertyID INT,
    @city NVARCHAR(30),
    @street NVARCHAR(50),
    @house_number NVARCHAR(6),
    @total_floors INT,
    @open_view BIT,
    @number_of_rooms INT,
    @property_size INT,
    @price DECIMAL(18,2),
    @photos_and_videos NVARCHAR(255),
    @date_up_to_sale DATE,
    @PropertyTypeId INT,
    @PropertyStatusId INT,
    @AirDirectionId INT,
    @FeatureIds NVARCHAR(MAX) = NULL,
    @brokerId INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        UPDATE Properties 
        SET city = @city, 
            street = @street, 
            house_number = @house_number, 
            total_floors = @total_floors, 
            open_view = @open_view, 
            number_of_rooms = @number_of_rooms, 
            property_size = @property_size, 
            price = @price, 
            photos_and_videos = @photos_and_videos, 
            date_up_to_sale = @date_up_to_sale
        WHERE id = @PropertyID;

        UPDATE Property_PropertyTypes 
        SET PropertyTypeId = @PropertyTypeId 
        WHERE PropertyId = @PropertyID;

        UPDATE Property_property_status 
        SET PropertyStatusId = @PropertyStatusId 
        WHERE PropertyId = @PropertyID;

        UPDATE Properties_AirDirections 
        SET direction_id = @AirDirectionId 
        WHERE property_id = @PropertyID;

        UPDATE Brokers_Apartment 
        SET broker_id = @brokerId 
        WHERE apartment_id = @PropertyID;

        DELETE FROM Property_PropertyFeatures WHERE PropertyId = @PropertyID;
        
        IF @FeatureIds IS NOT NULL AND @FeatureIds <> ''
        BEGIN
            DECLARE @xml XML = CAST('<i>' + REPLACE(@FeatureIds, ',', '</i><i>') + '</i>' AS XML);
            INSERT INTO Property_PropertyFeatures (PropertyId, FeatureId)
            SELECT @PropertyID, x.i.value('.', 'INT') FROM @xml.nodes('i') AS x(i);
        END

        COMMIT TRANSACTION;
        SELECT 'Success' AS Result;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO


ALTER PROCEDURE GetPropertyById
    @PropertyId INT
AS
BEGIN
    SELECT
        p.id AS PropertyID,
        p.city,
        p.street,
        p.house_number,
        p.total_floors,
        p.open_view,
        p.number_of_rooms,
        p.property_size,
        p.price,
        p.photos_and_videos,
        p.date_up_to_sale,
        pt.TypeName AS PropertyType,
        ps.StatusName AS PropertyStatus,
        ad.direction AS AirDirection,
        MAX(ba.broker_id) AS broker_id, 
        STRING_AGG(pf.FeatureName, ', ') AS Features
    FROM Properties p
    LEFT JOIN Property_PropertyTypes ppt ON p.id = ppt.PropertyId
    LEFT JOIN property_type pt ON ppt.PropertyTypeId = pt.PropertyTypeId
    LEFT JOIN Property_property_status pps ON p.id = pps.PropertyId
    LEFT JOIN property_status ps ON pps.PropertyStatusId = ps.StatusId
    LEFT JOIN Properties_AirDirections pad ON p.id = pad.property_id
    LEFT JOIN air_directions ad ON pad.direction_id = ad.id
    LEFT JOIN Property_PropertyFeatures ppf ON p.id = ppf.PropertyId
    LEFT JOIN PropertyFeatures pf ON ppf.FeatureId = pf.FeatureId
    LEFT JOIN Brokers_Apartment ba ON p.id = ba.apartment_id
    WHERE p.id = @PropertyId
    GROUP BY
        p.id, p.city, p.street, p.house_number, p.total_floors,
        p.open_view, p.number_of_rooms, p.property_size, p.price,
        p.photos_and_videos, p.date_up_to_sale, pt.TypeName, ps.StatusName, ad.direction;
END
GO

CREATE OR ALTER PROCEDURE SearchProperties
(
    @SearchText NVARCHAR(100) = NULL, 
    @City NVARCHAR(30) = NULL, 
    @MinPrice DECIMAL(18,2) = NULL,  
    @MaxPrice DECIMAL(18,2) = NULL,
    @Rooms INT = NULL,               
    @Floors INT = NULL,
    @MinSize INT = NULL
)
AS
BEGIN
    SELECT *
    FROM Properties
    WHERE 
        (@SearchText IS NULL 
           OR street LIKE '%' + @SearchText + '%'
           OR city LIKE '%' + @SearchText + '%')
        
AND (@City IS NULL OR city IN (SELECT value FROM STRING_SPLIT(@City, ',')))        
        AND (@MinPrice IS NULL OR price >= @MinPrice)
        AND (@MaxPrice IS NULL OR price <= @MaxPrice)
        AND (@Rooms IS NULL OR number_of_rooms >= @Rooms)
        AND (@Floors IS NULL OR total_floors <= @Floors)
        AND (@MinSize IS NULL OR property_size >= @MinSize)

    ORDER BY id;
END;


CREATE PROCEDURE GetAllBrokers
AS
BEGIN
    SELECT
        idBroker,
        name,
        phoneNumber,
        email,
        NumberOfSales,
        BrokeragePercentages
    FROM Brokers
    ORDER BY name;
END;
GO


ALTER PROCEDURE CreateFullProperty  
    @city NVARCHAR(30),  
    @street NVARCHAR(50),  
    @house_number NVARCHAR(6),  
    @total_floors INT,  
    @open_view BIT,  
    @number_of_rooms INT,  
    @property_size INT,  
    @price DECIMAL(18,2),  
    @photos_and_videos NVARCHAR(255),  
    @date_up_to_sale DATE,  
    @PropertyTypeId INT,  
    @PropertyStatusId INT,  
    @AirDirectionId INT,  
    @FeatureIds NVARCHAR(MAX) = NULL,  
    @brokerId INT
AS  
BEGIN  
    SET NOCOUNT ON;  
    BEGIN TRANSACTION;  
  
    BEGIN TRY  
        INSERT INTO Properties (city, street, house_number, total_floors, open_view, number_of_rooms, property_size, price, photos_and_videos, date_up_to_sale)  
        VALUES (@city, @street, @house_number, @total_floors, @open_view, @number_of_rooms, @property_size, @price, @photos_and_videos, @date_up_to_sale);  
  
        DECLARE @NewPropertyId INT = SCOPE_IDENTITY();  
   
        INSERT INTO Property_PropertyTypes (PropertyId, PropertyTypeId) VALUES (@NewPropertyId, @PropertyTypeId);  
  
        INSERT INTO Property_property_status (PropertyId, PropertyStatusId) VALUES (@NewPropertyId, @PropertyStatusId);  
  
        INSERT INTO Properties_AirDirections (property_id, direction_id) VALUES (@NewPropertyId, @AirDirectionId);  
  
        INSERT INTO Brokers_Apartment (broker_id, apartment_id)   
        VALUES (@brokerId, @NewPropertyId);  
  
        IF @FeatureIds IS NOT NULL AND @FeatureIds <> ''  
        BEGIN  
            DECLARE @xml XML = CAST('<i>' + REPLACE(@FeatureIds, ',', '</i><i>') + '</i>' AS XML);  
            INSERT INTO Property_PropertyFeatures (PropertyId, FeatureId)  
            SELECT @NewPropertyId, x.i.value('.', 'INT') FROM @xml.nodes('i') AS x(i);  
        END  
  
        COMMIT TRANSACTION;  
    END TRY  
    BEGIN CATCH  
        ROLLBACK TRANSACTION;  
        THROW;  
    END CATCH  
END;

CREATE PROCEDURE CreateBroker
    @name NVARCHAR(30),
   @phoneNumber NVARCHAR(13),
    @email NVARCHAR(30),
    @NumberOfSales INT,
    @BrokeragePercentages DECIMAL(18,2)
AS
BEGIN
    SET NOCOUNT ON;
   
    INSERT INTO Brokers (name, phoneNumber, email, NumberOfSales, BrokeragePercentages)
    VALUES (@name, @phoneNumber, @email, @NumberOfSales, @BrokeragePercentages);
   
    SELECT SCOPE_IDENTITY() AS NewBrokerId;
END;
GO

CREATE PROCEDURE GetBrokerById  
    @BrokerID INT  
AS  
BEGIN  
    SELECT  
        idBroker,  
        name,  
        phoneNumber,  
        email,  
        NumberOfSales,  
        BrokeragePercentages  
    FROM Brokers  
    WHERE idBroker = @BrokerID; 
END;